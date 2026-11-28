# HTTP API

The server exposes a small JSON API used by the app. It is meant to run on your own machine (see [security.md](security.md) before exposing it publicly).

Base URL in development: `http://localhost:3000`. Errors return `{ "error": "message" }` with a 4xx/5xx status.

| Method and path | Purpose |
|---|---|
| `GET /api/health` | `{ ok, ai, solc }`. `ai` is true when a Gemini key is configured. |
| `GET /api/templates` | List of templates: `id`, `title`, `description`, `level`, `useCase`, `contractName`. |
| `GET /api/templates/:id` | The template's source plus its compile result. `404` for an unknown id. |
| `POST /api/compile` | Compile your own source. |
| `POST /api/generate` | Natural language to a compiled contract (needs `GEMINI_API_KEY`). |
| `POST /api/explain` | Explain an error, transaction summary or contract. |

## Compile result (shared shape)

```json
{
  "ok": true,
  "compiled": { "contractName": "Greeter", "abi": [], "bytecode": "0x…" },
  "errors":   [{ "severity": "error",   "message": "…", "line": 3 }],
  "warnings": [{ "severity": "warning", "message": "…", "line": 1 }],
  "lint":     [{ "severity": "warning", "message": "Uses tx.origin …", "line": 12 }]
}
```
`compiled` is present only when `ok` is true.

## `POST /api/compile`
Body: `{ "source": "<solidity>", "contractName": "Optional" }`. Returns the compile result. `400` if `source` is missing.

## `POST /api/generate`
Body: `{ "prompt": "what the contract should do", "language": "en" | "sw" }`.
- `400` if the prompt is shorter than 10 or longer than 2000 characters.
- `503` if no AI key is configured. `502` if the AI service fails.

Returns the compile result plus:
```json
{
  "title": "…", "summary": "…", "source": "…",
  "plain": { "whatItDoes": ["…"], "whoIsInControl": "…", "whatCanGoWrong": ["…"] },
  "walkthrough": [{ "title": "…", "lines": "12-20", "explanation": "…" }],
  "attempts": 1
}
```
`attempts` is how many tries it took to get code that compiles (maximum 3). If all fail, `ok` is false and `errors` explains why.

## `POST /api/explain`
Body: `{ "text": "error or summary", "language": "en" | "sw" }`. Returns:
```json
{ "title": "…", "explanation": "…", "fix": ["…"], "source": "ai" | "rules" }
```
Works without an AI key for common errors (`source: "rules"`).
