// Relative base so the built game works from any folder or static host.
// Dev-only: POST /__save?name=foo.png stores a render in .renders/ (used by model.html for photo comparisons).
import fs from 'node:fs';
import path from 'node:path';

export default {
  base: './',
  server: { host: '127.0.0.1', watch: { ignored: ['**/.renders/**'] } },
  build: {
    chunkSizeWarningLimit: 4000,
    rolldownOptions: {
      input: ['index.html', 'classic.html', 'fp.html', 'model.html', 'coverage.html'],
    },
  },
  plugins: [{
    name: 'save-renders',
    configureServer(server: { middlewares: { use: (p: string, f: (req: any, res: any) => void) => void } }) {
      server.middlewares.use('/__save', (req, res) => {
        const url = new URL(req.url ?? '', 'http://x');
        const name = (url.searchParams.get('name') ?? 'render.png').replace(/[^\w.\-]/g, '_');
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => chunks.push(c));
        req.on('end', () => {
          const dir = path.resolve(process.cwd(), '.renders');
          fs.mkdirSync(dir, { recursive: true });
          const file = path.join(dir, name);
          fs.writeFileSync(file, Buffer.concat(chunks));
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ saved: file }));
        });
      });
    },
  }],
};
