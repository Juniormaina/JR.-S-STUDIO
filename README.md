# Jr.'s Studio — Injective Web3 Developer Console & Trading Platform

**Jr.'s Studio** is a Web3 developer console and trading environment designed for the **Injective Protocol**. It brings together real-time orderbook trading, SDK execution playgrounds, API benchmarking, wallet derivation tools, and AI-powered dApp code generation.

---

## 🌟 Key Features & Tooling

### 1. 🚀 Public Landing Page & Wallet Access Gate
- **Live Testnet Market Ticker**: Streaming prices, 24h percentage changes, and volume for core Injective pairs (`INJ/USDT`, `ATOM/USDT`, `BTC/USDT`, `ETH/USDT`, `SOL/USDT`).
- **Wallet Authentication Gate**: Public entry page requiring Web3 wallet authentication (or optional Demo Mode) to unlock the workspace console.
- **Provider Multi-Connect**: Native support for Keplr, Leap, Cosmostation, and EVM wallets (MetaMask) via EIP-712 typed message signing.

### 2. 📊 Real-Time Trading Console & Portfolio
- **Interactive Depth & Candlestick Charts**: Real-time price action visualizations powered by Recharts.
- **Spot Orderbook Execution**: Bids and asks depth visualization with sub-second order placement and live execution tracking.
- **Subaccount & Portfolio Manager**: Multi-asset asset distribution pie charts, transaction logs, and asset transfer controls.

### 3. ⚡ Index API vs. Chain API Explorer
- **gRPC Benchmarking Engine**: Compare response latencies, payload sizes, and caching mechanisms between:
  - **Indexer API**: Off-chain relational indexer for streaming orderbook depth, trade logs, and account histories via WebSockets/Redis.
  - **Chain API**: On-chain Tendermint & Cosmos SDK node queries for bank balances, account sequence numbers, and CosmWasm contract execution.
- **Visual Flow Diagrams**: Interactive architecture flow mapping out dApp client interactions.

### 4. 💻 Injective TypeScript SDK Playground
- **Executable Code Snippets**: Live sandbox running `@injectivelabs/sdk-ts`, `@injectivelabs/networks`, and `@injectivelabs/wallet-ts`.
- **Interactive Parameters**: Test market orderbook requests, Cosmos bank balance queries, subaccount transfers, and derivative position fetching.
- **Real-Time Console Output**: View raw JSON responses and execution logs directly in the UI.

### 5. 🤖 AI dApp Bootstrapper (Gemini 3.6 Flash)
- **Instant Code Generator**: Built-in AI engine powered by `@google/genai` (Gemini 3.6 Flash) that generates full-stack Injective TypeScript boilerplate.
- **Architecture Templates**:
  - Decentralized Spot DEX Frontend
  - Perpetual Futures Trading Bot
  - CosmWasm Smart Contract Frontend
  - Cross-Chain IBC & Bridge Manager
- **Multi-File Preview & One-Click Copy**: Inspect generated components, API helpers, and setup commands.

### 6. 🔐 Wallet & EIP-712 Signer Hub
- **Bech33 ↔ Eth Hex Address Converter**: Convert Injective native addresses (`inj1...`) to their derived Ethereum Hex equivalents (`0x...`) using BIP44 Coin Type `60'`.
- **EIP-712 Typed Data Signer**: Construct and test off-chain domain-typed signatures for MetaMask and Ethermint compatibility.
- **MsgSend Dispatcher**: Broadcast on-chain token transactions directly through Injective Chain APIs.
- **Testnet INJ Faucet**: Instant top-up mechanism to request +10.0 Testnet INJ for testing.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts
- **Backend Service**: Node.js, Express, `@google/genai` (Gemini 3.6 Flash)
- **Web3 Ecosystem**: `@injectivelabs/sdk-ts`, `@injectivelabs/networks`, `@injectivelabs/wallet-ts`, `@injectivelabs/utils`

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation & Execution

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env` file (or set environment variables) for Gemini AI features:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Production Build & Launch**:
   ```bash
   npm run build
   npm start
   ```

---

## 📜 License

Distributed under the MIT License. Built for the Injective developer community.
