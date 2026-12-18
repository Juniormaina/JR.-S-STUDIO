import { GoogleGenAI } from '@google/genai';
import type { ExplainResponse, GenerateResponse, Language, PlainSummary, WalkthroughStep } from '../shared/types';
import { explainWithRules, genericExplanation } from '../shared/rules.js';
import { compileSource } from './compile.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const MAX_ATTEMPTS = 3;

let client: GoogleGenAI | null = null;
export function aiAvailable(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key) && key !== 'MY_GEMINI_API_KEY';
}
function ai(): GoogleGenAI {
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  return client;
}

const langName = (l: Language) => (l === 'sw' ? 'Kiswahili' : 'English');

const GENERATE_SYSTEM = `You write small, safe, beginner-friendly Solidity smart contracts for the Avalanche C-Chain (EVM), for people with no coding background.

Hard rules for the contract:
- One file, "pragma solidity ^0.8.20;", SPDX MIT header, NO imports and NO external libraries.
- Keep it as small and simple as the request allows. Prefer clear names, custom errors and events.
- Never use selfdestruct, delegatecall, tx.origin, inline assembly, or on-chain randomness.
- Send AVAX with call{value: ...}("") after updating state (checks-effects-interactions). Prefer pull payments.
- Never store personal data on-chain. Say so in a comment if the request implies it.
- Put short plain-English comments above every function.
- If the request is unclear or unsafe to build, build the smallest safe version and say what you assumed in "summary".

Reply with JSON only, matching exactly:
{
  "title": "short name",
  "summary": "2 sentences, everyday words, including any assumptions you made",
  "contractName": "the main contract name",
  "solidity": "the full source code",
  "plain": {
    "whatItDoes": ["3-6 short bullets, what people can do with it, no jargon"],
    "whoIsInControl": "one or two sentences: who can change things or move money, and who cannot",
    "whatCanGoWrong": ["2-4 honest bullets: limits, risks, things it does NOT protect against"]
  },
  "walkthrough": [ { "title": "step name", "lines": "e.g. 12-20", "explanation": "what this part does and why, for a beginner" } ]
}
"walkthrough" has 3 to 6 steps in the order the code appears.`;

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}
function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}
function parseJson(text: string | undefined): Record<string, unknown> {
  const raw = (text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function toPlain(v: unknown): PlainSummary {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return {
    whatItDoes: asStringArray(o.whatItDoes),
    whoIsInControl: asString(o.whoIsInControl),
    whatCanGoWrong: asStringArray(o.whatCanGoWrong),
  };
}

function toWalkthrough(v: unknown): WalkthroughStep[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((s) => (s && typeof s === 'object' ? (s as Record<string, unknown>) : {}))
    .map((s) => ({ title: asString(s.title), lines: asString(s.lines) || undefined, explanation: asString(s.explanation) }))
    .filter((s) => s.title && s.explanation);
}

/** Natural language -> compiled contract. Compile errors are sent back to the model for up to 3 tries. */
export async function generateContract(prompt: string, language: Language): Promise<GenerateResponse> {
  let source = '';
  let lastErrors = '';
  let result: GenerateResponse | null = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const request =
      attempt === 1
        ? `Request from the user: ${prompt}\n\nWrite all explanation text in ${langName(language)}. Keep the code and code comments in English.`
        : `Request from the user: ${prompt}\n\nYour previous code failed to compile.\n\nCode:\n${source}\n\nCompiler errors:\n${lastErrors}\n\nFix it and return the full JSON again. Write explanation text in ${langName(language)}.`;

    const response = await ai().models.generateContent({
      model: MODEL,
      contents: request,
      config: { systemInstruction: GENERATE_SYSTEM, responseMimeType: 'application/json' },
    });
    const data = parseJson(response.text);
    source = asString(data.solidity);
    const compiled = source ? compileSource(source, asString(data.contractName) || undefined) : null;

    result = {
      ok: Boolean(compiled?.ok),
      compiled: compiled?.compiled,
      errors: compiled?.errors ?? [{ severity: 'error', message: 'The AI did not return any code. Try rephrasing your request.' }],
      warnings: compiled?.warnings ?? [],
      lint: compiled?.lint ?? [],
      title: asString(data.title, 'Your contract'),
      summary: asString(data.summary),
      plain: toPlain(data.plain),
      source,
      walkthrough: toWalkthrough(data.walkthrough),
      attempts: attempt,
    };
    if (result.ok) return result;
    lastErrors = result.errors.map((e) => `${e.line ? `line ${e.line}: ` : ''}${e.message}`).join('\n');
  }
  return result as GenerateResponse;
}

const EXPLAIN_SYSTEM = `You explain blockchain errors and transactions to complete beginners on Avalanche (C-Chain, Fuji testnet is chain 43113).
Be calm and concrete. No jargon without a one-line explanation. Never ask for private keys or seed phrases; if the user pasted one, tell them to treat it as compromised.
Reply with JSON only: { "title": "one line", "explanation": "2-4 short sentences", "fix": ["1-4 concrete steps"] }`;

export async function explainError(text: string, language: Language): Promise<ExplainResponse> {
  const rule = explainWithRules(text, language);
  if (!aiAvailable()) return rule ?? genericExplanation(language);

  try {
    const hint = rule ? `\n\nA quick rule-based guess was: ${rule.title}. Use it only if it fits.` : '';
    const response = await ai().models.generateContent({
      model: MODEL,
      contents: `Explain this in ${langName(language)}:\n\n${text.slice(0, 6000)}${hint}`,
      config: { systemInstruction: EXPLAIN_SYSTEM, responseMimeType: 'application/json' },
    });
    const data = parseJson(response.text);
    const explanation = asString(data.explanation);
    if (!explanation) return rule ?? genericExplanation(language);
    return { title: asString(data.title, rule?.title ?? 'Explanation'), explanation, fix: asStringArray(data.fix), source: 'ai' };
  } catch {
    return rule ?? genericExplanation(language);
  }
}
