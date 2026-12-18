import express from 'express';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import * as h from './server/handlers';
import type { Reply } from './server/handlers';

dotenv.config({ quiet: true });

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '200kb' }));

// The server never sees a private key. Contracts are deployed from the browser wallet,
// or from your own machine with `npm run deploy` (key read from your local .env).

type Handler = (req: express.Request) => Reply | Promise<Reply>;
const route = (method: 'get' | 'post', url: string, run: Handler) =>
  app[method](url, async (req, res) => {
    const r = await run(req);
    res.status(r.status).json(r.body);
  });

route('get', '/api/health', () => h.health());
route('get', '/api/templates', () => h.templates());
route('get', '/api/templates/:id', (req) => h.template(req.params.id));
route('post', '/api/compile', (req) => h.compile(req.body));
route('post', '/api/generate', (req) => h.generate(req.body));
route('post', '/api/explain', (req) => h.explain(req.body));

async function start() {
  // `npm start` runs the bundled dist/server.cjs. Detect that so it serves the built app without
  // needing NODE_ENV to be set (setting env vars in npm scripts differs between Windows and macOS/Linux).
  const bundled = typeof __filename !== 'undefined' && /dist[\\/]server\.cjs$/.test(__filename);
  if (process.env.NODE_ENV !== 'production' && !bundled) {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const dist = path.join(process.cwd(), 'dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.listen(PORT, '0.0.0.0', () => console.log(`Jr.'s Studio running at http://localhost:${PORT}`));
}

start();
