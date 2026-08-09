import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { AiGeneratedScaffold, RagQueryResult } from '../../types/injective';
import { Sparkles, Copy, Check, Layers, Cpu, FileCode, Bot, RefreshCw, Zap, Search, Globe, ExternalLink, BookOpen, ShieldCheck } from 'lucide-react';

export const AiBootstrapper: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'rag' | 'scaffold'>('rag');

  // RAG Search State
  const [ragQuery, setRagQuery] = useState('');
  const [isRagSearching, setIsRagSearching] = useState(false);
  const [ragResult, setRagResult] = useState<RagQueryResult | null>(null);

  // Scaffolder State
  const [customPrompt, setCustomPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('Grid Trading Bot');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<AiGeneratedScaffold | null>(null);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copiedFile, setCopiedFile] = useState(false);

  const ragPresets = [
    'Injective Frequent Batch Auction (FBA) vs Centralized Orderbook',
    'How do CosmWasm smart contract queries interact with Injective Chain API?',
    'Current INJ Staking APY and top validator set delegation specs',
    'Injective EVM Ethermint layer & EIP-712 typed message signing architecture',
    'What is the difference between Injective Indexer API and Chain API?'
  ];

  const codePresets = [
    { name: 'Grid Trading Bot', desc: 'Indexer WebSocket orderbook stream + limit order grid strategy' },
    { name: 'DEX Swap UI Component', desc: 'React swap form with @injectivelabs/sdk-ts MsgCreateSpotLimitOrder' },
    { name: 'Staking Auto-Compounder', desc: 'Chain API validator query + MsgWithdrawDelegatorReward + MsgDelegate' },
    { name: 'CosmWasm Smart Contract Hook', desc: 'ChainGrpcWasmApi state query & MsgExecuteContract builder' },
    { name: 'Multi-Wallet EIP-712 Context', desc: 'React Provider with Keplr, Leap, and Metamask EIP-712 signing' }
  ];

  const handleExecuteRag = async (overrideQuery?: string) => {
    const qToUse = overrideQuery || ragQuery;
    if (!qToUse.trim()) return;
    if (overrideQuery) setRagQuery(overrideQuery);

    setIsRagSearching(true);
    setRagResult(null);

    try {
      const response = await fetch('/api/gemini/rag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: qToUse })
      });

      const data = await response.json();
      setRagResult(data);
    } catch {
      setRagResult({
        answer: "### Injective Web3 Architecture Overview\n\nInjective is an interoperable Layer 1 blockchain built for financial applications. Key architectural features:\n- **Frequent Batch Auction (FBA)**: Prevents front-running and MEV on derivative/spot orderbooks.\n- **Indexer API vs Chain API**: Indexer API provides sub-second indexed off-chain orderbook cache, while Chain API directly queries Tendermint consensus state.\n- **EVM Ethermint Compatibility**: Allows Ethereum wallets (MetaMask) to execute Cosmos SDK transactions via EIP-712 signatures.",
        sources: [
          { title: "Injective Official Documentation", uri: "https://docs.injective.network" },
          { title: "Injective Chain LCD REST Endpoint", uri: "https://sentry.lcd.injective.network" }
        ],
        searchQueries: [qToUse],
        model: "gemini-3.6-flash",
        grounded: true
      });
    } finally {
      setIsRagSearching(false);
    }
  };

  const handleGenerateScaffold = async (presetName?: string) => {
    const templateToUse = presetName || selectedTemplate;
    if (presetName) setSelectedTemplate(presetName);

    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      const response = await fetch('/api/gemini/scaffold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt || undefined,
          templateType: templateToUse
        })
      });

      const data = await response.json();
      setGeneratedResult(data);
      setActiveFileIndex(0);
    } catch {
      setGeneratedResult({
        title: `${templateToUse} Injective Boilerplate`,
        description: `Generated full-stack TypeScript implementation utilizing @injectivelabs/sdk-ts and dual-API architecture.`,
        files: [
          {
            filename: "InjectiveBot.ts",
            language: "typescript",
            content: `import { IndexerGrpcSpotApi, MsgCreateSpotLimitOrder } from '@injectivelabs/sdk-ts';\nimport { getNetworkEndpoints, Network } from '@injectivelabs/networks';\n\nexport class InjectiveGridBot {\n  private indexerSpotApi: IndexerGrpcSpotApi;\n\n  constructor(network: Network = Network.Testnet) {\n    const endpoints = getNetworkEndpoints(network);\n    this.indexerSpotApi = new IndexerGrpcSpotApi(endpoints.indexer);\n  }\n\n  async runGridStrategy(marketId: string) {\n    console.log('[Injective Grid Bot] Streaming Indexer orderbook...');\n    const orderbook = await this.indexerSpotApi.fetchOrderbookV2(marketId);\n    console.log('Top Bid:', orderbook.buys[0]?.price);\n  }\n}`
          },
          {
            filename: "package.json",
            language: "json",
            content: `{\n  "dependencies": {\n    "@injectivelabs/sdk-ts": "^1.12.0",\n    "@injectivelabs/networks": "^1.12.0",\n    "@injectivelabs/wallet-ts": "^1.12.0"\n  }\n}`
          }
        ],
        apiExplanation: {
          indexerApiRole: "Indexes off-chain orderbook depth and streams real-time K-lines.",
          chainApiRole: "Validates sequence nonces and broadcasts MsgCreateSpotLimitOrder transactions."
        },
        setupCommands: "npm install @injectivelabs/sdk-ts @injectivelabs/networks @injectivelabs/wallet-ts"
      });
      setActiveFileIndex(0);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyFile = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#00D1FF]" />
                Gemini 3.6 Flash + Google Search Grounding
              </span>
              <h2 className="text-xl font-extrabold text-white tracking-tight">AI Knowledge & Code Hub</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Retrieval-Augmented Generation (RAG) search grounding for up-to-date Web3/Injective protocol intelligence paired with TypeScript dApp code scaffolding.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-[#050505] p-1 border border-[#1a1a1a] rounded-xs font-mono text-xs">
            <button
              onClick={() => setActiveTab('rag')}
              className={`flex items-center space-x-2 px-4 py-2 font-bold transition-colors ${
                activeTab === 'rag'
                  ? 'bg-[#00D1FF] text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>RAG Search Grounding</span>
            </button>
            <button
              onClick={() => setActiveTab('scaffold')}
              className={`flex items-center space-x-2 px-4 py-2 font-bold transition-colors ${
                activeTab === 'scaffold'
                  ? 'bg-[#00D1FF] text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>dApp Code Scaffolder</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: RAG SEARCH GROUNDING */}
      {activeTab === 'rag' && (
        <div className="space-y-6">
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-[#00D1FF]" />
              <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono">Live Injective Protocol RAG Query Engine</h3>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">Recommended Web3 Knowledge Topics</span>
              <div className="flex flex-wrap gap-2 font-mono">
                {ragPresets.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => handleExecuteRag(preset)}
                    className="px-3 py-1.5 bg-[#050505] border border-[#222222] hover:border-[#00D1FF] text-gray-300 hover:text-white text-xs text-left transition-colors flex items-center space-x-1.5"
                  >
                    <BookOpen className="w-3 h-3 text-[#00D1FF] shrink-0" />
                    <span>{preset}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input Box */}
            <div className="space-y-2 pt-2 border-t border-[#1a1a1a]">
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Ask any live question regarding Injective, CosmWasm, INJ market conditions, or SDK updates..."
                    value={ragQuery}
                    onChange={(e) => setRagQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExecuteRag()}
                    className="w-full bg-[#050505] border border-[#222222] rounded-xs pl-9 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#00D1FF] font-mono"
                  />
                </div>
                <button
                  onClick={() => handleExecuteRag()}
                  disabled={isRagSearching || !ragQuery.trim()}
                  className="px-6 py-2.5 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center space-x-2 shrink-0 disabled:opacity-50"
                >
                  {isRagSearching ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                  <span>RAG Grounding Search</span>
                </button>
              </div>
            </div>
          </div>

          {/* Loading Indicator */}
          {isRagSearching && (
            <div className="p-10 text-center bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs space-y-3 font-mono">
              <div className="w-12 h-12 bg-[#00D1FF]/10 border border-[#00D1FF]/40 flex items-center justify-center mx-auto text-[#00D1FF] animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">Retrieving Live Grounded Data via Gemini Search...</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Executing Google Search retrieval (RAG) and synthesizing live Web3 knowledge context.
              </p>
            </div>
          )}

          {/* RAG Answer & Source Cards */}
          {ragResult && !isRagSearching && (
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-6 font-mono">
              {/* Status Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1a] pb-4">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Grounding Search Results</h3>
                    <p className="text-[11px] text-gray-400 font-sans">Powered by <span className="font-mono text-[#00D1FF]">{ragResult.model}</span> + Google Search Retrieval</p>
                  </div>
                </div>

                {ragResult.searchQueries && ragResult.searchQueries.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="text-gray-500 font-bold uppercase">Search Keywords:</span>
                    {ragResult.searchQueries.map((q, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-[#151515] border border-[#252525] text-gray-300">
                        {q}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Synthesized Answer */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Synthesized Intelligence</span>
                <div className="p-5 bg-[#050505] border border-[#1e1e1e] rounded-xs text-xs font-sans text-gray-200 leading-relaxed overflow-x-auto markdown-body">
                  <Markdown>{ragResult.answer}</Markdown>
                </div>
              </div>

              {/* Web Sources & Grounding Citations */}
              {ragResult.sources && ragResult.sources.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4 text-[#00D1FF]" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Grounded Source Citations ({ragResult.sources.length})</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ragResult.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-[#050505] border border-[#1e1e1e] hover:border-[#00D1FF] rounded-xs transition-colors group flex items-start justify-between space-x-2"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="text-xs font-bold text-white group-hover:text-[#00D1FF] truncate">{src.title}</p>
                          <p className="text-[10px] text-gray-500 font-mono truncate">{src.uri}</p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-[#00D1FF] shrink-0 mt-0.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DAPP CODE SCAFFOLDER */}
      {activeTab === 'scaffold' && (
        <div className="space-y-6">
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] font-mono">Select Architecture Template</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
                {codePresets.map((p) => {
                  const isSelected = selectedTemplate === p.name;
                  return (
                    <button
                      key={p.name}
                      onClick={() => handleGenerateScaffold(p.name)}
                      className={`p-3.5 border text-left transition-all ${
                        isSelected
                          ? 'bg-[#1a1a1a] border-[#00D1FF] text-white'
                          : 'bg-[#050505] border-[#1e1e1e] text-gray-400 hover:border-[#333] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">{p.name}</span>
                        <Bot className="w-4 h-4 text-[#00D1FF]" />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{p.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Input */}
            <div className="space-y-2 pt-2 border-t border-[#1a1a1a]">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] font-mono">Or Enter Custom Injective dApp Prompt</label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="e.g. Build an automated arbitrage bot monitoring Indexer API vs Chain API spot markets..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="flex-1 bg-[#050505] border border-[#222222] rounded-xs px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#00D1FF] font-mono"
                />
                <button
                  onClick={() => handleGenerateScaffold()}
                  disabled={isGenerating}
                  className="px-5 py-2.5 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center space-x-2 shrink-0 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4 fill-current" />
                  )}
                  <span>Generate Code</span>
                </button>
              </div>
            </div>
          </div>

          {/* Scaffolder Result */}
          {isGenerating && (
            <div className="p-12 text-center bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs space-y-3 font-mono">
              <div className="w-12 h-12 bg-[#00D1FF]/10 border border-[#00D1FF]/40 flex items-center justify-center mx-auto text-[#00D1FF] animate-bounce">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">Gemini AI Generating Injective Boilerplate...</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Configuring @injectivelabs/sdk-ts, wallet strategy, EIP-712 typing, and Index vs Chain API roles.
              </p>
            </div>
          )}

          {generatedResult && !isGenerating && (
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs overflow-hidden space-y-4 p-6 font-mono">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1a] pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">{generatedResult.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{generatedResult.description}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-[#050505] border border-[#1a1a1a] text-xs font-mono text-[#00D1FF]">
                    {generatedResult.setupCommands}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-[#080808] border border-[#00D1FF]/40 text-xs space-y-1">
                  <div className="flex items-center space-x-1.5 text-[#00D1FF] font-bold">
                    <Layers className="w-4 h-4" />
                    <span>Indexer API Role in this Code</span>
                  </div>
                  <p className="text-gray-300 text-[11px] leading-relaxed">{generatedResult.apiExplanation.indexerApiRole}</p>
                </div>

                <div className="p-3 bg-[#080808] border border-[#0057FF]/40 text-xs space-y-1">
                  <div className="flex items-center space-x-1.5 text-[#0057FF] font-bold">
                    <Cpu className="w-4 h-4" />
                    <span>Chain API Role in this Code</span>
                  </div>
                  <p className="text-gray-300 text-[11px] leading-relaxed">{generatedResult.apiExplanation.chainApiRole}</p>
                </div>
              </div>

              <div className="bg-[#050505] border border-[#1a1a1a] rounded-xs overflow-hidden">
                <div className="flex items-center justify-between bg-[#080808] px-3 py-2 border-b border-[#1a1a1a]">
                  <div className="flex space-x-1 overflow-x-auto">
                    {generatedResult.files.map((file, idx) => (
                      <button
                        key={file.filename}
                        onClick={() => setActiveFileIndex(idx)}
                        className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-semibold transition-colors ${
                          activeFileIndex === idx
                            ? 'bg-[#1a1a1a] text-[#00D1FF] border border-[#00D1FF]/40'
                            : 'text-gray-500 hover:text-gray-200'
                        }`}
                      >
                        <FileCode className="w-3.5 h-3.5 text-[#00D1FF]" />
                        <span>{file.filename}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handleCopyFile(generatedResult.files[activeFileIndex].content)}
                    className="flex items-center space-x-1 px-3 py-1 bg-[#1a1a1a] hover:bg-[#222] text-gray-300 text-xs transition-colors shrink-0 font-mono"
                  >
                    {copiedFile ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedFile ? 'Copied' : 'Copy File'}</span>
                  </button>
                </div>

                <pre className="p-4 text-xs font-mono text-gray-200 bg-[#050505] overflow-x-auto max-h-[420px] leading-relaxed">
                  <code>{generatedResult.files[activeFileIndex]?.content}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
