import { describe, expect, it } from 'vitest';
import health from '../api/health';
import compile from '../api/compile';
import explain from '../api/explain';
import template from '../api/templates/[id]';
import templates from '../api/templates/index';

/** Calls a Vercel function the way the platform does, with a minimal request and response. */
async function call(fn: (req: never, res: never) => Promise<unknown>, req: { method: string; query?: Record<string, string>; body?: unknown }) {
  const out = { status: 0, body: undefined as unknown, headers: {} as Record<string, string> };
  const res = {
    status(c: number) {
      out.status = c;
      return res;
    },
    setHeader(k: string, v: string) {
      out.headers[k] = v;
    },
    json(b: unknown) {
      out.body = b;
    },
  };
  await fn({ query: {}, ...req } as never, res as never);
  return out;
}

describe('Vercel API functions', () => {
  it('answers health and lists templates', async () => {
    expect((await call(health, { method: 'GET' })).body).toMatchObject({ ok: true });
    const list = (await call(templates, { method: 'GET' })).body as Array<{ id: string }>;
    expect(list.map((t) => t.id)).toContain('greeter');
  });

  it('compiles a template by id and reports unknown ones', async () => {
    const r = await call(template, { method: 'GET', query: { id: 'greeter' } });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ ok: true });
    expect((await call(template, { method: 'GET', query: { id: 'nope' } })).status).toBe(404);
  });

  it('validates input and the HTTP method', async () => {
    expect((await call(compile, { method: 'POST', body: {} })).status).toBe(400);
    expect((await call(compile, { method: 'GET' })).status).toBe(405);
    expect((await call(explain, { method: 'POST', body: { text: 'user rejected the request' } })).body).toMatchObject({ source: 'rules' });
  });
});
