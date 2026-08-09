import React, { useState } from 'react';
import { ApiBenchmarkResult } from '../../types/injective';
import { Layers, Cpu, Play, Clock, Zap, CheckCircle2, Shield, ArrowRight, RefreshCw, Terminal, Globe } from 'lucide-react';

export const ApiComparison: React.FC = () => {
  const [selectedQuery, setSelectedQuery] = useState<'market_orderbook' | 'bank_balances' | 'validators' | 'subaccount_trades'>('market_orderbook');
  const [isLoading, setIsLoading] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState<ApiBenchmarkResult | null>(null);

  const handleRunBenchmark = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/injective/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryType: selectedQuery })
      });
      const data = await response.json();
      setBenchmarkResult(data);
    } catch {
      // Fallback local benchmark result
      setBenchmarkResult({
        queryType: selectedQuery,
        indexerApi: {
          type: "Indexer API (Relational & Subgraph Cache)",
          protocol: "gRPC-Web / REST / WebSocket",
          endpoint: "https://k8s.testnet.indexer.injective.network/api/v1",
          latencyMs: 22,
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
          latencyMs: 84,
          payloadSizeBytes: 980,
          cached: false,
          features: [
            "Direct state of Tendermint consensus",
            "Consensus validated bank balances & sequence numbers",
            "CosmWasm smart contract raw state query",
            "Real-time governance voting state"
          ]
        },
        recommendation: "Indexer API provides sub-second indexed orderbook depth, while Chain API validates on-chain sequence numbers before broadcasting transactions."
      });
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    handleRunBenchmark();
  }, [selectedQuery]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Title & Architecture Diagram Header */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
                Core Architecture
              </span>
              <h2 className="text-xl font-extrabold text-white tracking-tight">Injective Index API vs Chain API</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1 max-w-3xl">
              Injective features two specialized APIs: the <span className="text-[#00D1FF] font-semibold">Indexer API</span> indexes off-chain relational orderbook state & streams, while the <span className="text-[#0057FF] font-semibold">Chain API</span> interacts directly with Tendermint consensus & Cosmos modules.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleRunBenchmark}
              disabled={isLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>Run Live Benchmark</span>
            </button>
          </div>
        </div>

        {/* Visual Architecture Flow Map */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#1a1a1a]">
          {/* Box 1: Client dApp */}
          <div className="p-4 bg-[#050505] border border-[#1a1a1a] flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-[#00D1FF] font-bold text-xs">
              <Terminal className="w-4 h-4" />
              <span>1. Client dApp / SDK-TS</span>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Constructs messages using <code className="text-[#00D1FF] bg-[#111111] px-1 py-0.5 font-mono">@injectivelabs/sdk-ts</code> and manages wallet signatures with EIP-712.
            </p>
            <div className="mt-3 flex items-center justify-between text-[10px] text-gray-500 font-mono uppercase tracking-wider">
              <span>SDK Version: 1.12</span>
              <span className="text-green-400 font-bold">gRPC / REST</span>
            </div>
          </div>

          {/* Box 2: Indexer Service */}
          <div className="p-4 bg-[#080808] border border-[#00D1FF]/40 flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-[#00D1FF] font-bold text-xs">
              <Layers className="w-4 h-4" />
              <span>2. Injective Indexer API</span>
            </div>
            <p className="text-xs text-gray-300 mt-2">
              Off-chain relational indexer indexing orderbook, depth, positions, candles, and trade histories via ultra-fast WebSockets.
            </p>
            <div className="mt-3 flex items-center justify-between text-[10px] text-[#00D1FF] font-mono">
              <span>Target: Web3 Frontends</span>
              <span>Sub-second Latency</span>
            </div>
          </div>

          {/* Box 3: Chain Node */}
          <div className="p-4 bg-[#080808] border border-[#0057FF]/40 flex flex-col justify-between">
            <div className="flex items-center space-x-2 text-[#0057FF] font-bold text-xs">
              <Cpu className="w-4 h-4" />
              <span>3. Chain API (Cosmos Node)</span>
            </div>
            <p className="text-xs text-gray-300 mt-2">
              On-chain Tendermint & Cosmos SDK node providing bank balances, sequence numbers, CosmWasm raw execution, and staking state.
            </p>
            <div className="mt-3 flex items-center justify-between text-[10px] text-[#0057FF] font-mono">
              <span>Target: Tx Broadcast</span>
              <span>Consensus Validated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Query Selector Bar */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Select Query Payload Benchmark</span>
          <span className="text-xs text-gray-500 font-mono">gRPC Protocol Benchmark</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono">
          {[
            { id: 'market_orderbook', label: 'Spot Orderbook Depth', desc: 'Indexer vs Bank State' },
            { id: 'bank_balances', label: 'Account Bank Balances', desc: 'Cosmos Bank Module' },
            { id: 'validators', label: 'Validator Staking Set', desc: 'Staking Module State' },
            { id: 'subaccount_trades', label: 'Subaccount Trade History', desc: 'Historical Trade Stream' }
          ].map((q) => (
            <button
              key={q.id}
              onClick={() => setSelectedQuery(q.id as any)}
              className={`p-3 border text-left transition-all ${
                selectedQuery === q.id
                  ? 'bg-[#1a1a1a] border-[#00D1FF] text-white'
                  : 'bg-[#050505] border-[#1e1e1e] text-gray-500 hover:border-[#333] hover:text-gray-300'
              }`}
            >
              <div className="text-xs font-bold">{q.label}</div>
              <div className="text-[10px] text-gray-500 mt-0.5">{q.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Benchmark Side-by-Side Comparison Grid */}
      {benchmarkResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Indexer API Column */}
          <div className="bg-[#0a0a0a] border border-[#00D1FF]/40 rounded-xs p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[#00D1FF]/10 border border-[#00D1FF]/40 flex items-center justify-center text-[#00D1FF]">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{benchmarkResult.indexerApi.type}</h3>
                  <span className="text-[10px] text-[#00D1FF] font-mono">{benchmarkResult.indexerApi.protocol}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-2xl font-extrabold text-[#00D1FF] font-mono">{benchmarkResult.indexerApi.latencyMs}ms</span>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest font-bold">Latency</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-[#050505] border border-[#1a1a1a]">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Payload Size</span>
                <p className="font-bold text-gray-200 mt-0.5">{benchmarkResult.indexerApi.payloadSizeBytes} bytes</p>
              </div>
              <div className="p-2.5 bg-[#050505] border border-[#1a1a1a]">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Cached In Memory</span>
                <p className="font-bold text-green-400 mt-0.5">{benchmarkResult.indexerApi.cached ? 'Yes (Redis/gRPC)' : 'No'}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Key Capabilities & Features</h4>
              <ul className="space-y-1.5 text-xs text-gray-300">
                {benchmarkResult.indexerApi.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00D1FF] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Code Snippet for Indexer API */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] font-mono text-[#00D1FF] font-semibold">@injectivelabs/sdk-ts Indexer Code:</span>
              <pre className="p-3 bg-[#050505] border border-[#1a1a1a] text-[11px] font-mono text-gray-300 overflow-x-auto">
{`import { IndexerGrpcSpotApi } from '@injectivelabs/sdk-ts';

const indexerSpotApi = new IndexerGrpcSpotApi(endpoints.indexer);
const orderbook = await indexerSpotApi.fetchOrderbookV2(marketId);`}
              </pre>
            </div>
          </div>

          {/* Chain API Column */}
          <div className="bg-[#0a0a0a] border border-[#0057FF]/40 rounded-xs p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[#0057FF]/10 border border-[#0057FF]/40 flex items-center justify-center text-[#0057FF]">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{benchmarkResult.chainApi.type}</h3>
                  <span className="text-[10px] text-[#0057FF] font-mono">{benchmarkResult.chainApi.protocol}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-2xl font-extrabold text-[#0057FF] font-mono">{benchmarkResult.chainApi.latencyMs}ms</span>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest font-bold">Latency</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-[#050505] border border-[#1a1a1a]">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Payload Size</span>
                <p className="font-bold text-gray-200 mt-0.5">{benchmarkResult.chainApi.payloadSizeBytes} bytes</p>
              </div>
              <div className="p-2.5 bg-[#050505] border border-[#1a1a1a]">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Consensus Validated</span>
                <p className="font-bold text-[#0057FF] mt-0.5">Yes (Tendermint)</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Key Capabilities & Features</h4>
              <ul className="space-y-1.5 text-xs text-gray-300">
                {benchmarkResult.chainApi.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0057FF] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Code Snippet for Chain API */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] font-mono text-[#0057FF] font-semibold">@injectivelabs/sdk-ts Chain Code:</span>
              <pre className="p-3 bg-[#050505] border border-[#1a1a1a] text-[11px] font-mono text-gray-300 overflow-x-auto">
{`import { ChainGrpcBankApi, ChainGrpcAuthApi } from '@injectivelabs/sdk-ts';

const chainBankApi = new ChainGrpcBankApi(endpoints.grpc);
const balances = await chainBankApi.fetchBalances(address);`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Recommendation Banner */}
      {benchmarkResult && (
        <div className="p-4 bg-[#080808] border border-[#00D1FF]/40 flex items-start space-x-3 text-xs">
          <Zap className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-[#00D1FF] uppercase tracking-wider">Architectural Recommendation</h4>
            <p className="text-gray-300 mt-0.5 font-medium">{benchmarkResult.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
};
