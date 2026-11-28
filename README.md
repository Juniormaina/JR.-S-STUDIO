# Jr.'s Studio — an on-ramp for Avalanche builders

Describe a smart contract in plain English or Kiswahili, understand it, deploy it to the **Avalanche Fuji testnet**, and use it, with no code required. Built for students, newcomers and vibe coders.

> Independent community project, not an official Avalanche product. **Testnet only.** AI-written contracts are unaudited.

## What it does

| Feature | What you get |
|---|---|
| **Describe → Build → Deploy** | Write what you want in words. The AI writes the contract, it is compiled and checked (compile errors are fed back to the AI for up to 3 automatic fixes), and you see a plain-language summary: what it does, who controls it, what can go wrong. Deploy to Fuji with your wallet. |
| **Templates (work without AI)** | Greeter, Attestation Registry (single hashes and Merkle-batch anchoring), Escrow, Chama (rotating savings). |
| **Use it without code** | After deploying, a page is generated from the contract's ABI so you can read and write to it. |
| **Explain this** | Paste an error or a Fuji transaction hash and get a plain explanation. Common errors are explained offline in English and Kiswahili; the AI handles the rest. |
| **Next steps** | Links to the official [Avalanche Builder Hub](https://build.avax.network/console) for the faucet, L1 creation, nodes, Academy and docs. |

### What it deliberately does not do
Creating L1s, running nodes, staking, bridging, the faucet and precompile tools already exist in the Avalanche Builder Hub. This project links to them instead of copying them.

## Run it in VS Code

Requires Node.js 20+.

```bash
npm install
cp .env.example .env     # then edit .env
npm run dev              # http://localhost:3000
```

In `.env`:

- `GEMINI_API_KEY` enables describe-a-contract and AI explanations (templates and the rule-based explainer work without it).
- `PRIVATE_KEY` is only for the command-line deploy below.

### Deploy from your machine (command line)

Use a **throwaway wallet that only holds Fuji test AVAX**. Never put a mainnet key or a seed phrase in `.env`. The key is read locally, never printed, never sent anywhere except to sign your transaction, and `.env` is git-ignored.

1. Get test AVAX for that wallet from the faucet in the [Builder Console](https://build.avax.network/console).
2. Check without sending anything:
   ```bash
   npm run deploy -- greeter "Hello Avalanche" --dry-run
   ```
3. Deploy:
   ```bash
   npm run deploy -- greeter "Hello Avalanche"
   npm run deploy -- attestation-registry
   npm run deploy -- escrow 0xWORKER 0xARBITER --value 0.1
   npm run deploy -- chama '["0xA…","0xB…","0xC…"]' 100000000000000000
   npm run deploy -- ./MyContract.sol            # your own single-file contract (no imports)
   ```
   Results are saved to `deployments/fuji.json` (git-ignored).

### Deploy from the browser
Connect Core or MetaMask, switch to Fuji, and deploy from the Build tab. The wallet signs; the server never sees a key.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the app and API |
| `npm test` | Contract and helper tests (local in-memory chain) |
| `npm run compile` | Compile all templates and print warnings |
| `npm run deploy -- …` | Deploy to Fuji from your machine |
| `npm run lint` | Type-check |
| `npm run build` / `npm start` | Production build and server |

## How it is built

- `contracts/templates/` — the Solidity templates.
- `server/` — Express API: compile (solc-js, no network needed), AI generation with a compile-and-repair loop, error explanations.
- `shared/` — code used by both the server and the browser: chain config, argument parsing, offline error rules.
- `src/` — React + Tailwind interface, `viem` for wallet and chain access.
- `scripts/` — command-line compile and deploy.
- `tests/` — Vitest, using an in-memory Ganache chain.

## Known limits

- Fuji explorer links use `https://explorer-test.avax.network/c-chain`; if its URL layout changes, edit `shared/chain.ts` or set `VITE_FUJI_EXPLORER_URL`.
- Generated contracts must be a single file with no imports.
- The Kiswahili text is a first draft and should be reviewed by a native speaker. The interface labels are English; the language switch applies to explanations.
- Static checks flag a few risky patterns but are **not** a security audit.
- Ganache (tests only) is no longer maintained; swap in another in-process EVM if it becomes a problem.
