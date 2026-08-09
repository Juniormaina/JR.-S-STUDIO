import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Mock / Live Injective Indexer API Endpoint
app.get("/api/injective/indexer/markets", (req, res) => {
  res.json({
    timestamp: new Date().toISOString(),
    source: "Injective Indexer API (gRPC / REST)",
    network: "injective-1 / testnet-8",
    markets: [
      {
        marketId: "0xa5038e5c382212269a667201b17b20468923055e2d6b38466e3efb8e21010373",
        ticker: "INJ/USDT",
        baseToken: "INJ",
        quoteToken: "USDT",
        price: 24.85,
        change24h: 4.25,
        volume24h: 42850900,
        high24h: 25.60,
        low24h: 23.40,
        minQuantityTickSize: "1000000000000000", // 0.001 INJ
        minPriceTickSize: "1000", // 0.001 USDT
      },
      {
        marketId: "0x4ca0f92fc3778088d6be737350d3108e90792823d29a00882e339d332d96c9c8",
        ticker: "BTC/USDT PERP",
        baseToken: "BTC",
        quoteToken: "USDT",
        price: 68420.00,
        change24h: 1.52,
        volume24h: 184500900,
        high24h: 69100.00,
        low24h: 67200.00,
        minQuantityTickSize: "10000",
        minPriceTickSize: "100000",
        fundingRate: "0.00012",
      },
      {
        marketId: "0x1737751c911fa48a042898953f40f09ec54316688f9a2638848d79313ea79b30",
        ticker: "ETH/USDT PERP",
        baseToken: "ETH",
        quoteToken: "USDT",
        price: 2840.50,
        change24h: 2.14,
        volume24h: 92300400,
        high24h: 2890.00,
        low24h: 2780.00,
        minQuantityTickSize: "100000",
        minPriceTickSize: "10000",
        fundingRate: "0.00008",
      },
      {
        marketId: "0x0000000000000000000000000000000000000000000000000000000000000001",
        ticker: "ATOM/USDT",
        baseToken: "ATOM",
        quoteToken: "USDT",
        price: 7.12,
        change24h: -0.85,
        volume24h: 12400000,
        high24h: 7.35,
        low24h: 7.02,
        minQuantityTickSize: "1000000000000000",
        minPriceTickSize: "1000",
      }
    ]
  });
});

// Mock / Live Injective Chain API Endpoint (Bank & Auth Module)
app.get("/api/injective/chain/bank", (req, res) => {
  const address = (req.query.address as string) || "inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz";
  res.json({
    timestamp: new Date().toISOString(),
    source: "Injective Chain API (Cosmos SDK gRPC / LCD)",
    network: "injective-1",
    blockHeight: "68,492,104",
    account: {
      address: address,
      ethAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
      accountNumber: "142859",
      sequence: "42",
      pubKey: "type.googleapis.com/cosmos.crypto.secp256k1.PubKey"
    },
    balances: [
      { denom: "inj", amount: "125482000000000000000", formatted: "125.482 INJ" },
      { denom: "peggy0xdAC17F958D2ee523a2206206994597C13D831ec7", amount: "2500000000", formatted: "2,500.00 USDT" },
      { denom: "ibc/C4CFF46F44280FB49A4C034230A1599B200A78E764319E5E51FCB760611CE92B", amount: "150000000", formatted: "150.00 ATOM" }
    ]
  });
});

// API Benchmark Comparison Endpoint
app.post("/api/injective/compare", (req, res) => {
  const { queryType } = req.body;
  const startIndexer = Date.now();
  // Simulate network query latencies
  const indexerLatency = Math.floor(Math.random() * 15) + 18; // 18-33ms
  const chainLatency = Math.floor(Math.random() * 45) + 65;  // 65-110ms

  res.json({
    queryType: queryType || "market_orderbook",
    indexerApi: {
      type: "Indexer API (Relational & Subgraph Cache)",
      protocol: "gRPC-Web / REST / WebSocket",
      endpoint: "https://k8s.testnet.indexer.injective.network/api/v1",
      latencyMs: indexerLatency,
      payloadSizeBytes: 2480,
      cached: true,
      features: [
        "Historical Orderbook state & depth visualizer",
        "Subaccount PnL calculations & unrealized profit",
        "K-line candlestick charts aggregation",
        "Instant WebSocket push notifications"
      ]
    },
    chainApi: {
      type: "Chain API (Cosmos SDK On-Chain Node State)",
      protocol: "Tendermint gRPC / REST LCD",
      endpoint: "https://sentry.lcd.injective.network",
      latencyMs: chainLatency,
      payloadSizeBytes: 980,
      cached: false,
      features: [
        "Direct state of Tendermint consensus",
        "Consensus validated bank balances & sequence numbers",
        "CosmWasm smart contract raw state query",
        "Real-time governance voting state"
      ]
    },
    recommendation: queryType === "bank_balances" || queryType === "sequence"
      ? "Use Chain API: Crucial for authoritative balance checks and nonce sequence for transaction broadcasting."
      : "Use Indexer API: Sub-second indexed orderbooks, trades, and portfolio historical analytics."
  });
});

// Simulate Transaction Broadcasting Endpoint
app.post("/api/injective/simulate-tx", (req, res) => {
  const { msgType, params, sender } = req.body;
  const mockTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  
  res.json({
    success: true,
    txHash: mockTxHash,
    height: Math.floor(Math.random() * 1000) + 68492000,
    gasUsed: 124800,
    gasWanted: 200000,
    sender: sender || "inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz",
    msgType: msgType || "MsgCreateSpotLimitOrder",
    events: [
      { type: "message", attributes: [{ key: "action", value: msgType || "MsgCreateSpotLimitOrder" }] },
      { type: "coin_spent", attributes: [{ key: "amount", value: "120000000000000uinj" }] }
    ],
    timestamp: new Date().toISOString()
  });
});

// AI Scaffolding endpoint powered by Gemini API
app.post("/api/gemini/scaffold", async (req, res) => {
  try {
    const { prompt, templateType } = req.body;
    if (!prompt && !templateType) {
      return res.status(400).json({ error: "Missing prompt or templateType" });
    }

    const systemInstruction = `You are an expert Web3 Injective Protocol Developer specializing in @injectivelabs/sdk-ts, @injectivelabs/ts-types, @injectivelabs/wallet-ts, and Injective Architecture (Index API vs Chain API).
Generate clean, well-commented, production-ready TypeScript code snippets for building a full-stack dApp on Injective.
Explain clearly how Indexer API vs Chain API are used in the generated code.

Always format your response as JSON matching this schema:
{
  "title": "Short descriptive title of the generated component/module",
  "description": "2-3 sentences explaining the architecture and SDK usage",
  "files": [
    {
      "filename": "e.g. useInjectiveSDK.ts",
      "language": "typescript",
      "content": "// TypeScript code..."
    }
  ],
  "apiExplanation": {
    "indexerApiRole": "Explanation of what Indexer API handles in this snippet",
    "chainApiRole": "Explanation of what Chain API handles in this snippet"
  },
  "setupCommands": "npm install @injectivelabs/sdk-ts @injectivelabs/ts-types @injectivelabs/wallet-ts"
}
`;

    const userQuery = prompt 
      ? `Generate an Injective Web3 TypeScript implementation for: ${prompt}. Mode: ${templateType || "custom"}`
      : `Generate boilerplate code for Injective dApp template: ${templateType}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userQuery,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    let jsonResult;
    try {
      jsonResult = JSON.parse(text || "{}");
    } catch {
      jsonResult = {
        title: "Injective SDK Implementation",
        description: "Generated Injective TypeScript SDK component.",
        files: [{ filename: "InjectiveSnippet.ts", language: "typescript", content: text }],
        apiExplanation: {
          indexerApiRole: "Indexer API provides off-chain query data and streams.",
          chainApiRole: "Chain API handles direct state queries and tx broadcasting."
        },
        setupCommands: "npm install @injectivelabs/sdk-ts @injectivelabs/ts-types"
      };
    }

    res.json(jsonResult);
  } catch (error: any) {
    console.error("Gemini scaffold error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate AI scaffolding" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Injective dApp Server running at http://localhost:${PORT}`);
  });
}

startServer();
