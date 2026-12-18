import { aiAvailable, explainError, generateContract } from './ai.js';
import { compileSource, solcVersion } from './compile.js';
import { getTemplate, TEMPLATES } from './templates.js';
import type { HealthResponse, Language, TemplateResponse } from '../shared/types';

/** Framework-free API logic, shared by the local Express server and the Vercel functions in /api. */
export interface Reply {
  status: number;
  body: unknown;
}

const ok = (body: unknown): Reply => ({ status: 200, body });
const fail = (status: number, error: string): Reply => ({ status, body: { error } });
const asLanguage = (v: unknown): Language => (v === 'sw' ? 'sw' : 'en');
const bodyOf = (b: unknown): Record<string, unknown> => (b && typeof b === 'object' ? (b as Record<string, unknown>) : {});

export const health = (): Reply => {
  const body: HealthResponse = { ok: true, ai: aiAvailable(), solc: solcVersion() };
  return ok(body);
};

export const templates = (): Reply => ok(TEMPLATES);

export const template = (id: unknown): Reply => {
  const t = typeof id === 'string' ? getTemplate(id) : null;
  if (!t) return fail(404, 'Unknown template');
  const body: TemplateResponse = { template: t.info, source: t.source, ...compileSource(t.source, t.info.contractName) };
  return ok(body);
};

export const compile = (raw: unknown): Reply => {
  const { source, contractName } = bodyOf(raw);
  if (typeof source !== 'string' || !source.trim()) return fail(400, 'Missing source');
  return ok(compileSource(source, typeof contractName === 'string' ? contractName : undefined));
};

export const generate = async (raw: unknown): Promise<Reply> => {
  const b = bodyOf(raw);
  const prompt = typeof b.prompt === 'string' ? b.prompt.trim() : '';
  if (prompt.length < 10) return fail(400, 'Describe what you want in a sentence or two.');
  if (prompt.length > 2000) return fail(400, 'Please keep the description under 2000 characters.');
  if (!aiAvailable()) return fail(503, 'AI is not set up. Add GEMINI_API_KEY to your .env file, or start from a template.');
  try {
    return ok(await generateContract(prompt, asLanguage(b.language)));
  } catch (e) {
    console.error('generate failed:', e);
    return fail(502, 'The AI service did not respond. Try again in a moment.');
  }
};

export const explain = async (raw: unknown): Promise<Reply> => {
  const b = bodyOf(raw);
  const text = typeof b.text === 'string' ? b.text.trim() : '';
  if (!text) return fail(400, 'Paste an error message, transaction summary or contract.');
  return ok(await explainError(text, asLanguage(b.language)));
};
