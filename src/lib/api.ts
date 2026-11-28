import type { ExplainResponse, GenerateResponse, HealthResponse, Language, TemplateInfo, TemplateResponse } from '../../shared/types';

async function http<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error('Could not reach the Jr.\'s Studio server. Is `npm run dev` still running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  return data as T;
}

const post = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  health: () => http<HealthResponse>('/api/health'),
  templates: () => http<TemplateInfo[]>('/api/templates'),
  template: (id: string) => http<TemplateResponse>(`/api/templates/${encodeURIComponent(id)}`),
  generate: (prompt: string, language: Language) => http<GenerateResponse>('/api/generate', post({ prompt, language })),
  explain: (text: string, language: Language) => http<ExplainResponse>('/api/explain', post({ text, language })),
};
