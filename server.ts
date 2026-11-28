import express from 'express';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { compileSource, solcVersion } from './server/compile';
import { getTemplate, TEMPLATES } from './server/templates';
import { aiAvailable, explainError, generateContract } from './server/ai';
import type { HealthResponse, Language, TemplateResponse } from './shared/types';

dotenv.config({ quiet: true });

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '200kb' }));

const asLanguage = (v: unknown): Language => (v === 'sw' ? 'sw' : 'en');

// The server never sees a private key. Contracts are deployed from the browser wallet,
// or from your own machine with `npm run deploy` (key read from your local .env).

app.get('/api/health', (_req, res) => {
  const body: HealthResponse = { ok: true, ai: aiAvailable(), solc: solcVersion() };
  res.json(body);
});

app.get('/api/templates', (_req, res) => {
  res.json(TEMPLATES);
});

app.get('/api/templates/:id', (req, res) => {
  const t = getTemplate(req.params.id);
  if (!t) return res.status(404).json({ error: 'Unknown template' });
  const body: TemplateResponse = { template: t.info, source: t.source, ...compileSource(t.source, t.info.contractName) };
  res.json(body);
});

app.post('/api/compile', (req, res) => {
  const { source, contractName } = req.body ?? {};
  if (typeof source !== 'string' || !source.trim()) return res.status(400).json({ error: 'Missing source' });
  res.json(compileSource(source, typeof contractName === 'string' ? contractName : undefined));
});

app.post('/api/generate', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (prompt.length < 10) return res.status(400).json({ error: 'Describe what you want in a sentence or two.' });
  if (prompt.length > 2000) return res.status(400).json({ error: 'Please keep the description under 2000 characters.' });
  if (!aiAvailable()) {
    return res.status(503).json({ error: 'AI is not set up. Add GEMINI_API_KEY to your .env file, or start from a template.' });
  }
  try {
    res.json(await generateContract(prompt, asLanguage(req.body?.language)));
  } catch (e) {
    console.error('generate failed:', e);
    res.status(502).json({ error: 'The AI service did not respond. Try again in a moment.' });
  }
});

app.post('/api/explain', async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ error: 'Paste an error message, transaction summary or contract.' });
  res.json(await explainError(text, asLanguage(req.body?.language)));
});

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
