import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { checkpointUseFile, reviewDecisions } from './facade-inventory.mjs';

export function ensureReviewQueue(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS reviews(building TEXT PRIMARY KEY, stage TEXT, detail TEXT, stamp TEXT, checkpoint TEXT);
  CREATE TABLE IF NOT EXISTS visual_reviews (
    checkpoint TEXT PRIMARY KEY, building TEXT NOT NULL, worker TEXT NOT NULL,
    started TEXT NOT NULL, finished TEXT, report_path TEXT, report TEXT
  );
  CREATE UNIQUE INDEX IF NOT EXISTS one_open_review_per_worker
    ON visual_reviews(worker) WHERE finished IS NULL;
  CREATE TABLE IF NOT EXISTS review_requests (checkpoint TEXT PRIMARY KEY, reason TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS decided_checkpoints (checkpoint TEXT PRIMARY KEY);
  INSERT OR IGNORE INTO decided_checkpoints SELECT checkpoint FROM reviews WHERE checkpoint <> '';`);
}

// The production-board writer lock serializes claims with coordinator decisions.
export function reviewHandoff({root, staging, worker, checkpoint, reportPath}) {
  const folder=join(root,'handoff/worker-checkpoints');
  const db=new DatabaseSync(join(folder,'production-board.sqlite'));
  try {
    db.exec('PRAGMA busy_timeout=20000; BEGIN IMMEDIATE');
    ensureReviewQueue(db);
    if (checkpoint) {
      const receipt=db.prepare('SELECT * FROM visual_reviews WHERE checkpoint=?').get(checkpoint);
      if (receipt?.worker!==worker) throw Error('Checkpoint is not claimed by this reviewer.');
      if (receipt.finished) {
        if (reportPath!==receipt.report_path) throw Error('This checkpoint already has a different report.');
      } else {
        if (!/^game\/docs\/(?:[\w-]+\/)*[\w.-]+\.md$/i.test(reportPath??'')) throw Error('Use a project-relative review note under game/docs/.');
        const file=[staging,root].map(base=>resolve(base,reportPath)).find(existsSync);
        if (!file) throw Error('Review note is missing.');
        const report=readFileSync(file,'utf8');
        if (!report.includes(checkpoint)) throw Error('Identify the exact checkpoint in the review note.');
        const use=checkpointUseFile(folder,checkpoint);
        if (use) reviewDecisions(JSON.parse(readFileSync(use,'utf8')),report);
        db.prepare('UPDATE visual_reviews SET finished=?, report_path=?, report=? WHERE checkpoint=?')
          .run(new Date().toISOString(),reportPath,report,checkpoint);
      }
    }
    let current=db.prepare('SELECT * FROM visual_reviews WHERE worker=? AND finished IS NULL').get(worker);
    if (!current && worker==='Volta') {
      const ledger=new DatabaseSync(join(folder,'builder-handoffs.sqlite'),{readOnly:true});
      let candidates;
      try {
        candidates=ledger.prepare(`SELECT name,worker,checkpoint FROM builds WHERE checkpoint IS NOT NULL
          ORDER BY CASE name WHEN 'Morrison Hall' THEN 0
          WHEN 'Donnelly Centre for Cellular and Biomolecular Research' THEN 1 ELSE 2 END, rowid`).all();
      } finally { ledger.close(); }
      const claimed=db.prepare('SELECT 1 FROM visual_reviews WHERE checkpoint=?');
      const decided=db.prepare('SELECT 1 FROM decided_checkpoints WHERE checkpoint=?');
      const requested=db.prepare('SELECT reason FROM review_requests WHERE checkpoint=?');
      const next=candidates.find(b=>requested.get(b.checkpoint) && b.worker!==worker.replace(/-review$/,'') && !claimed.get(b.checkpoint) && !decided.get(b.checkpoint) && existsSync(join(folder,b.checkpoint)));
      if (next) {
        const started=new Date().toISOString();
        db.prepare('INSERT INTO visual_reviews (checkpoint,building,worker,started) VALUES (?,?,?,?)')
          .run(next.checkpoint,next.name,worker,started);
        current={checkpoint:next.checkpoint,building:next.name,worker,started};
      }
    }
    if (current) current.reason=db.prepare('SELECT reason FROM review_requests WHERE checkpoint=?').get(current.checkpoint)?.reason;
    db.exec('COMMIT');
    return current;
  } finally { db.close(); }
}
