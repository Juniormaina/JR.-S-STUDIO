# Security notes

Jr.'s Studio is a learning tool for a testnet. Read this before changing that.

## Keys and wallets
- **Browser deploys:** the wallet extension signs. The app and server never see a key or seed phrase.
- **Command-line deploys:** `PRIVATE_KEY` is read from `.env` on your machine, validated, used to sign, and never printed or stored. `.env` is git-ignored; only `.env.example` (placeholders) is committed. Use a throwaway key that holds only test AVAX.
- The Explain tab blocks input that looks like a 12 to 24 word recovery phrase. This is a simple heuristic, not a guarantee. A bare 64-character hex string is allowed because transaction hashes look the same, so never paste a private key there.

## Testnet only
- The UI blocks deploy and write actions unless the wallet is on Fuji (43113). The command-line script aborts if the RPC reports another chain.
- Do not add a mainnet option without adding a human review step for generated code first.

## AI-generated contracts
- Generated code is unaudited and can be wrong or unsafe in ways the checks cannot see.
- The prompt forbids risky patterns and the linter flags them after the fact, but neither is an audit.
- A successful compile means the syntax is valid, not that the logic matches what the user meant. The plain-language summary is also AI-written and can be inaccurate. Read the code or ask an experienced developer for anything of value.
- Generated contracts are never executed on the server. They are only compiled by solc-js (WebAssembly).

## Running the server for other people
The server is designed for local use. Before exposing it publicly, add:
- **Rate limiting and authentication.** `/api/generate` spends your Gemini quota and `/api/compile` uses CPU. There are no per-user limits yet. Request bodies are capped at 200 KB and prompts at 2000 characters.
- **A compile timeout or worker process.** A pathological input could tie up the Node process.
- **CORS and HTTPS configuration** appropriate to your host.

## Data
- Do not put personal data on-chain. The Attestation Registry template is built for hashes of records, not the records themselves. Blockchain data is public and permanent.
- Nothing is stored server-side by the app itself. The browser does not persist drafts or contracts.

## Reporting a problem
Open an issue on the repository. For anything involving a leaked key, rotate the key first.
