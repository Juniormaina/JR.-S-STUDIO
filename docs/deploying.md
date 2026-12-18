# Deploying to Avalanche Fuji

Everything here targets the **Fuji testnet** (chain ID 43113), where coins have no value. There is no mainnet option in the app.

## Before you start
1. Install Node.js 20 or newer.
2. Create a **throwaway wallet** just for testing (in Core or MetaMask).
3. Get free test AVAX for it from the faucet in the [Avalanche Builder Console](https://build.avax.network/console).

## Option A: from the browser (no key handling)
1. `npm run dev`, then open http://localhost:3000.
2. Click **Connect wallet**, then **Switch to Fuji** if asked.
3. Go to **Build**, pick a template or describe your contract, read the summary.
4. Fill in the constructor settings (if any) and click **Deploy to Fuji**. Confirm in your wallet.
5. Use the generated read/write page. If something fails, click **Explain this error**.

## Option B: from the command line
1. Copy `.env.example` to `.env` (macOS/Linux: `cp .env.example .env`, Windows: `copy .env.example .env`).
2. Set `PRIVATE_KEY` to the throwaway wallet's key (64 hex characters, with or without `0x`). **Never use a mainnet key or a seed phrase.**
3. Check first, without sending anything:
   ```bash
   npm run deploy -- greeter "Hello Avalanche" --dry-run
   ```
4. Deploy:
   ```bash
   npm run deploy -- greeter "Hello Avalanche"
   npm run deploy -- attestation-registry
   npm run deploy -- escrow 0xWORKER 0xARBITER --value 0.1
   npm run deploy -- chama 0xA,0xB,0xC 100000000000000000
   npm run deploy -- ./MyContract.sol            # your own single-file contract
   ```
   Lists can be comma-separated (`0xA,0xB`) or JSON (`["0xA","0xB"]`). Comma-separated avoids quoting problems on Windows.
5. The address and explorer links are printed and saved to `deployments/fuji.json` (git-ignored).

Options: `--value <AVAX>` sends AVAX to a payable constructor; `--dry-run` compiles and validates without sending.

## Troubleshooting

| You see | What it means | Fix |
|---|---|---|
| `PRIVATE_KEY is not set` | `.env` is missing or still has the placeholder | Copy `.env.example` to `.env` and set the key |
| `PRIVATE_KEY must be 64 hex characters` | Wrong format, often a seed phrase | Export the single account's private key |
| `This address has 0 test AVAX` | Wallet is empty | Use the faucet in the Builder Console |
| `RPC reports chain …, expected Fuji (43113)` | `FUJI_RPC_URL` points at another network | Remove it or fix the URL |
| `needs N constructor argument(s)` | Wrong number of arguments | Match the list printed in the message |
| Rate limited (429) | Public RPC limit | Wait, or use your own RPC via `FUJI_RPC_URL` |
| Explorer link is a 404 | The explorer's URL layout changed | Edit `shared/chain.ts` or set `FUJI_EXPLORER_URL` / `VITE_FUJI_EXPLORER_URL` |
| "Describe it" is disabled | No AI key | Set `GEMINI_API_KEY` in `.env` and restart |

The **Explain this** tab covers many of these errors offline, in English and Kiswahili.

## Production build
```bash
npm run build
npm start        # serves the built app on PORT (default 3000)
```


## Hosting on Vercel

The pages and the API both deploy to Vercel. The endpoints in `docs/api.md` run as serverless functions from the `api/` folder, configured by `vercel.json`. The local server (`npm run dev`) uses the same logic from `server/handlers.ts`.

1. Import the repository into Vercel. Defaults for a Vite project are fine.
2. Add `GEMINI_API_KEY` under Project Settings > Environment Variables if you want describe-a-contract and AI explanations. Templates and the offline explainer work without it.
3. Redeploy. Open `/api/health` on your site: it should answer `{"ok":true,...}`.

Notes: the first request after a quiet period is slow because the Solidity compiler has to load. Functions are limited to 60 seconds, which is enough for most AI requests but not guaranteed for the three-attempt repair loop. There is no rate limiting, so read [security.md](security.md) before sharing the URL widely.
