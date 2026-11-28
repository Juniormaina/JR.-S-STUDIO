# Architecture

Jr.'s Studio is a React app plus a small Express server. The browser talks to the chain directly through the user's wallet. The server only compiles code and calls the AI.

```
Browser (React, viem)                         Server (Express)                External
─────────────────────                         ─────────────────               ─────────────
Build tab ── describe ──────────────────────▶ POST /api/generate ──────────▶ Gemini
   │                                              │  compile (solc-js)
   │                                              │  errors? → ask Gemini to fix (max 3 tries)
   │◀──────── source, ABI, bytecode, summary ─────┘
   │
   ├── template ───────────────────────────▶ GET /api/templates/:id  (compile only, no AI)
   │
Deploy / use ─▶ user's wallet signs ───────────────────────────────────────▶ Avalanche Fuji RPC
Explain tab ── error text ────────────────▶ POST /api/explain ─────────────▶ Gemini (optional)
   │              offline rules first, AI only if configured
   └── tx hash ──▶ reads the transaction straight from the Fuji RPC (no server)
```

**Design rule: the server never sees a private key.** Browser deploys are signed by the wallet. The command-line deploy runs on the user's own machine.

## Folders

| Path | What lives there |
|---|---|
| `contracts/templates/` | Solidity templates (see [templates.md](templates.md)) |
| `server/compile.ts` | solc-js wrapper, error parsing, risky-pattern checks |
| `server/ai.ts` | Gemini calls: generate-and-repair loop, error explanations |
| `server/templates.ts` | Template catalogue (ids, titles, file names) |
| `server.ts` | Express routes, serves the app (Vite in dev, `dist/` when built) |
| `shared/` | Code used by both server and browser: `types.ts`, `chain.ts`, `args.ts`, `rules.ts` |
| `src/` | React interface. `lib/` holds wallet, chain and API helpers; `components/` the screens |
| `scripts/` | `compile.ts` and `deploy.ts` (command line) |
| `tests/` | Vitest suites. `helpers.ts` starts an in-memory Ganache chain |
| `docs/` | This documentation |

## Compilation

- `solc` (the npm package, WebAssembly build) runs in-process, so compiling needs no network access.
- Single file, named `Contract.sol` internally. **Imports are not supported**; contracts must be self-contained.
- Optimizer on (200 runs). EVM version `paris`, so the output also runs on older local test chains. Avalanche C-Chain runs it fine.
- If a source has several contracts, the one named by the AI (or the last deployable one) is used.
- `lintSource()` flags risky patterns: `selfdestruct`, `delegatecall`, `tx.origin`, inline assembly, `transfer`/`send`, `block.timestamp`, and on-chain randomness. These are hints for learners, **not an audit**.

## Describe → Build → Deploy

1. `POST /api/generate` sends the user's description to Gemini with a system prompt (see `GENERATE_SYSTEM` in `server/ai.ts`) that demands one self-contained file, no imports, no dangerous patterns, plain-English comments, and a JSON reply.
2. The reply is compiled. If it fails, the compiler errors and the previous code go back to the model. This repeats up to 3 times.
3. The response includes the source, ABI, bytecode, a plain-language summary (`whatItDoes`, `whoIsInControl`, `whatCanGoWrong`) and a line-by-line walkthrough.
4. The browser shows the summary first, then the code on request, then the deploy form built from the constructor's ABI.
5. After deploying, `ContractInteract` builds a read/write page from the ABI. Reads go through the public RPC; writes go through the wallet.

Explanations are written in English or Kiswahili (`language`: `en` | `sw`). Code and code comments are always English.

## Error explanations

`shared/rules.ts` holds regex-matched explanations for the most common newcomer errors, in English and Kiswahili. They work offline and without an API key. If a Gemini key is configured, the AI answer is used (the rule match is passed as a hint). If the AI fails, the rule answer is the fallback.

## Wallet and network

- `src/lib/wallet.ts` uses `window.avalanche` (Core wallet) if present, otherwise `window.ethereum` (MetaMask and others).
- Everything is pinned to Avalanche Fuji (chain ID 43113). Deploying and writing are blocked on any other network, and the command-line script refuses an RPC that reports a different chain.
- RPC and explorer URLs default to the values in `shared/chain.ts` and can be overridden with `VITE_FUJI_RPC_URL` / `VITE_FUJI_EXPLORER_URL` (app) or `FUJI_RPC_URL` / `FUJI_EXPLORER_URL` (scripts).

## Testing approach

- `tests/contracts.test.ts` deploys every template to an in-memory Ganache chain and exercises success and failure paths (access control, double actions, wrong amounts).
- `tests/server.test.ts` covers the compiler, lint rules, argument parsing, error rules and the deploy script's key validation.
- Transactions in tests use explicit legacy gas pricing to avoid fee-estimation differences between viem and the in-memory chain.
- Not covered by automated tests: the live AI calls and real Fuji deployments.
