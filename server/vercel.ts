import type { Reply } from './handlers.js';

interface Req {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
}
interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

/** Wraps a handler as a Vercel function that only answers the given HTTP method. */
export const route =
  (method: 'GET' | 'POST', run: (req: Req) => Reply | Promise<Reply>) =>
  async (req: Req, res: Res) => {
    if (req.method !== method) {
      res.setHeader('Allow', method);
      return res.status(405).json({ error: 'Method not allowed' });
    }
    try {
      const r = await run(req);
      res.status(r.status).json(r.body);
    } catch (e) {
      console.error('api error:', e);
      res.status(500).json({ error: 'Something went wrong on the server. Try again in a moment.' });
    }
  };
