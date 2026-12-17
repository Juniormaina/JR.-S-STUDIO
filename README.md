# Jr.'s Studio — an on-ramp for Avalanche builders

Describe a smart contract in plain English or Kiswahili, understand it, deploy it to the **Avalanche Fuji testnet**, and use it, with no code required. Built for students, newcomers and vibe coders.

> Independent community project, not an official Avalanche product. **Testnet only.** AI-written contracts are unaudited and must not be used with real money.

## What it does

| Feature | What you get |
|---|---|
| **Learn** | Eight short lessons from a first wallet to mainnet readiness: build, deploy, test, verify, connect an app, review, launch plan. Each has a checklist and a quick check. Progress is saved in the browser. |
| **Tools for your own contract** | After you deploy: a test plan from its actions, Standard JSON input and settings for source verification, starter viem code, and a downloadable readiness report. |
| **Describe → Build → Deploy** | Write what you want in words. The AI writes the contract and it is compiled and checked (compile errors are fed back to the AI for up to 3 automatic fixes). You see a plain-language summary first: what it does, who controls it, what can go wrong. Then deploy to Fuji with your wallet. |
| **Templates (no AI needed)** | Greeter, Attestation Registry (single hashes and Merkle-batch anchoring), Escrow, Chama (rotating savings). |
| **Use it without code** | After deploying, a page is generated from the contract so you can read and write to it. |
| **Explain this** | Paste an error or a Fuji transaction hash and get a plain explanation and next steps. Common errors work offline in English and Kiswahili; the AI handles the rest. |
| **Next steps** | Links to the official [Avalanche Builder Hub](https://build.avax.network/console) for the faucet, L1 creation, nodes, Academy and docs. |

### What it deliberately does not do
Creating L1s, running nodes, staking, bridging, the faucet and precompile tools already exist in the Avalanche Builder Hub. This project links to them instead of copying them.

## Quick start

Requires Node.js 20+.

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:3000
```

Edit `.env`:

| Variable | Needed for |
|---|---|
| `GEMINI_API_KEY` | Describe-a-contract and AI explanations. Templates, compile, deploy and the offline explainer work without it. |
| `PRIVATE_KEY` | Command-line deploys only. **Throwaway Fuji testnet key, never a mainnet key or seed phrase.** |
| `FUJI_RPC_URL`, `FUJI_EXPLORER_URL` | Optional overrides for the scripts (`VITE_FUJI_RPC_URL`, `VITE_FUJI_EXPLORER_URL` for the app). |
| `GEMINI_MODEL`, `PORT` | Optional. |

### Deploy to Fuji
- **Browser:** connect Core or MetaMask, switch to Fuji, deploy from the Build tab. The wallet signs; the server never sees a key.
- **Command line** (key read locally from `.env`, never printed):
  ```bash
  npm run deploy -- greeter "Hello Avalanche" --dry-run   # check without sending
  npm run deploy -- greeter "Hello Avalanche"
  npm run deploy -- escrow 0xWORKER 0xARBITER --value 0.1
  npm run deploy -- chama 0xA,0xB,0xC 100000000000000000
  npm run deploy -- ./MyContract.sol
  ```
  Get free test AVAX from the faucet in the [Builder Console](https://build.avax.network/console). Full steps and troubleshooting: [docs/deploying.md](docs/deploying.md).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the app and API with hot reload |
| `npm test` | Contract and helper tests (in-memory chain) |
| `npm run compile` | Compile all templates and print warnings |
| `npm run deploy -- …` | Deploy to Fuji from your machine |
| `npm run lint` | Type-check |
| `npm run build` then `npm start` | Production build and server |

## Documentation

| Document | Contents |
|---|---|
| [docs/deploying.md](docs/deploying.md) | Browser and command-line deploys, troubleshooting table |
| [docs/templates.md](docs/templates.md) | Each template's functions, roles and limitations |
| [docs/architecture.md](docs/architecture.md) | How the pieces fit, the AI repair loop, folder map, testing approach |
| [docs/api.md](docs/api.md) | The server's HTTP endpoints |
| [docs/security.md](docs/security.md) | Key handling, AI risks, what to add before exposing the server |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Adding templates and error explanations, conventions |

## Status and known limits

- There is no mainnet deploy button. The mainnet lesson is a readiness checklist, and ticked boxes are self-reported, not an audit.
- Source verification is manual on the explorer. The downloaded input is tested to rebuild the same bytecode, but an actual submission to Snowtrace has not been tried. Lesson text is English only.
- **Tested:** contracts on an in-memory chain, the compiler and helpers (24 tests), and a browser run with a mock wallet on a local chain. **Not covered by automated tests:** live AI calls and real Fuji deployments.
- The Fuji explorer URL layout (`shared/chain.ts`) is taken from the Avalanche docs and not verified against every page type. Override it if links 404.
- Generated contracts must be one file with no imports.
- Kiswahili text is a first draft and needs review by a native speaker. Interface labels are English; the language switch applies to explanations.
- Static checks flag a few risky patterns but are **not** a security audit.
- There is no rate limiting. Run the server locally, or see [docs/security.md](docs/security.md) before hosting it.
- Ganache (used in tests only) is no longer maintained; swap in another in-process EVM if it becomes a problem.
- No license file has been added yet. Choose one before accepting outside contributions.

## Ideas for later
Feed Avalanche's published `llms.txt` docs to the AI so generated contracts follow current guidance; more templates (crowdfund, vesting, ticketing); a review step before any mainnet option exists.
