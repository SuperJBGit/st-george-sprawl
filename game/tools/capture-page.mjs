import { DatabaseSync } from 'node:sqlite';
// One private Chromium process per invocation, controlled over its DevTools pipe.
import { spawn } from 'node:child_process';
import { access, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export function localUrl(port, pathname) {
  const number = Number(port);
  if (!Number.isInteger(number) || number < 1 || number > 65535) throw Error('Expected a local Vite port.');
  return new URL(pathname, 'http://127.0.0.1:' + number);
}

async function browserExecutable() {
  const candidates = [process.env.CHROMIUM_PATH];
  for (const root of [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA]) {
    if (root) candidates.push(join(root, 'Microsoft/Edge/Application/msedge.exe'), join(root, 'Google/Chrome/Application/chrome.exe'));
  }
  candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser');
  for (const path of candidates.filter(Boolean)) {
    try { await access(path); return path; } catch { /* Try the next installation. */ }
  }
  throw Error('Set CHROMIUM_PATH to the Chromium, Chrome or Edge executable.');
}

function connect(browser) {
  let sequence = 0;
  let failure;
  const pending = new Map();
  const fragments = [];
  function disconnect(error) {
    failure = error;
    for (const request of pending.values()) request.reject(error);
    pending.clear();
  }
  browser.once('error', disconnect);
  browser.once('exit', (code, signal) => disconnect(Error('Chromium exited (' + (signal ?? code) + ').')));
  browser.stdio[3].on('error', disconnect);
  browser.stdio[4].on('error', disconnect);
  browser.stdio[4].setEncoding('utf8');
  browser.stdio[4].on('data', chunk => {
    // Large PNG replies can span many pipe reads. Scan each chunk only once.
    const pieces = chunk.split('\0');
    for (const piece of pieces.slice(0, -1)) {
      fragments.push(piece);
      const packet = JSON.parse(fragments.join(''));
      fragments.length = 0;
      const request = pending.get(packet.id);
      if (request) {
        pending.delete(packet.id);
        if (packet.error) request.reject(Error(packet.error.message));
        else request.resolve(packet.result);
      }
    }
    if (pieces.at(-1)) fragments.push(pieces.at(-1));
  });
  return function send(method, params = {}, sessionId, timeout = 30000) {
    if (failure) return Promise.reject(failure);
    const id = ++sequence;
    return new Promise((resolveReply, reject) => {
      const timer = setTimeout(() => { pending.delete(id); reject(Error('Timed out in ' + method)); }, timeout);
      pending.set(id, {
        resolve: result => { clearTimeout(timer); resolveReply(result); },
        reject: reason => { clearTimeout(timer); reject(reason); },
      });
      browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  };
}

// SQLite releases each writer lock when its owning process exits. All campus
// checkouts on this machine share the same two slots in the user's temp folder.
export async function withRendererSlot(action) {
  for (;;) {
    for (let index = 0; index < 2; index++) {
      const slot = new DatabaseSync(join(tmpdir(), 'st-george-renderer-' + index + '.sqlite'));
      try {
        try {
          slot.exec('BEGIN IMMEDIATE');
        } catch (error) {
          if (error.errcode === 5 || error.errcode === 6) continue;
          throw error;
        }
        return await action();
      } finally {
        slot.close();
      }
    }
    await sleep(400 + Math.random() * 200);
  }
}

export async function withCapturePage(action) {
  // Keep the slot until the private browser closes. Windows can take a long
  // time removing its profile. That I/O no longer needs a renderer.
  let cleanProfile;
  try {
    return await withRendererSlot(() => capturePage(action, cleanup => { cleanProfile = cleanup; }));
  } finally {
    await cleanProfile?.();
  }
}

async function capturePage(action, afterClose) {
  const executable = await browserExecutable();
  const scratch = resolve(tmpdir()), prefix = 'st-george-capture-';
  const profile = await mkdtemp(join(scratch, prefix));
  const browser = spawn(executable, [
    '--headless', '--remote-debugging-pipe', '--disable-extensions', '--disable-background-networking',
    '--no-first-run', '--user-data-dir=' + profile, 'about:blank',
  ], { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const closed = new Promise(done => browser.once('close', done));
  const send = connect(browser);
  try {
    const { targetInfos } = await send('Target.getTargets');
    const target = targetInfos.find(info => info.type === 'page') ?? await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
    const page = (method, params, timeout) => send(method, params, sessionId, timeout);
    async function evaluate(expression, timeout) {
      const reply = await page('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, timeout);
      if (reply.exceptionDetails) throw Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text);
      return reply.result.value;
    }
    async function navigate(url) {
      const result = await page('Page.navigate', { url: String(url) });
      if (result.errorText) throw Error('Could not open ' + url + ' (' + result.errorText + '). Check the local Vite port.');
    }
    async function waitFor(expression, message, timeout = 45000) {
      const deadline = Date.now() + timeout;
      while (Date.now() < deadline) {
        if (await evaluate(expression, Math.max(1, deadline - Date.now()))) return;
        await sleep(200);
      }
      throw Error(message);
    }
    return await action({ page, evaluate, navigate, waitFor });
  } finally {
    if (browser.exitCode === null && browser.pid) {
      try { await send('Browser.close', {}, undefined, 3000); } catch { browser.kill(); }
    }
    await closed;
    if (dirname(profile) === scratch && profile.startsWith(join(scratch, prefix))) {
      afterClose(() => rm(profile, {recursive:true, force:true, maxRetries:5, retryDelay:250})
        .catch(error => console.warn('Temporary browser profile:', error.message)));
    }
  }
}
