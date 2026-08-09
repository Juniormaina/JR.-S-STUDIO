import React, { useState } from 'react';
import { AiGeneratedScaffold } from '../../types/injective';
import { Sparkles, Code2, Download, Copy, Check, Terminal, Layers, Cpu, FileCode, Play, Bot, RefreshCw, Zap } from 'lucide-react';

export const AiBootstrapper: React.FC = () => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('Grid Trading Bot');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<AiGeneratedScaffold | null>(null);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copiedFile, setCopiedFile] = useState(false);

  const presets = [
    { name: 'Grid Trading Bot', desc: 'Indexer WebSocket orderbook stream + limit order grid strategy' },
    { name: 'DEX Swap UI Component', desc: 'React swap form with @injectivelabs/sdk-ts MsgCreateSpotLimitOrder' },
    { name: 'Staking Auto-Compounder', desc: 'Chain API validator query + MsgWithdrawDelegatorReward + MsgDelegate' },
    { name: 'CosmWasm Smart Contract Hook', desc: 'ChainGrpcWasmApi state query & MsgExecuteContract builder' },
    { name: 'Multi-Wallet EIP-712 Context', desc: 'React Provider with Keplr, Leap, and Metamask EIP-712 signing' }
  ];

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
      // Fallback response if offline
      setGeneratedResult({
        title: `${templateToUse} Injective Boilerplate`,
        description: `Generated full-stack TypeScript implementation utilizing @injectivelabs/sdk-ts and dual-API architecture.`,
        files: [
          {
            filename: "InjectiveBot.ts",
            language: "typescript",
            content: `import { IndexerGrpcSpotApi, MsgCreateSpotLimitOrder } from '@injectivelabs/sdk-ts';
import { getNetworkEndpoints, Network } from '@injectivelabs/networks';

export class InjectiveGridBot {
  private indexerSpotApi: IndexerGrpcSpotApi;

  constructor(network: Network = Network.Testnet) {
    const endpoints = getNetworkEndpoints(network);
    this.indexerSpotApi = new IndexerGrpcSpotApi(endpoints.indexer);
  }

  async runGridStrategy(marketId: string) {
    console.log('[Injective Grid Bot] Streaming Indexer orderbook...');
    const orderbook = await this.indexerSpotApi.fetchOrderbookV2(marketId);
    console.log('Top Bid:', orderbook.buys[0]?.price);
  }
}`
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
      {/* Header Banner */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#00D1FF]" />
                Gemini 3.6 Flash
              </span>
              <h2 className="text-xl font-extrabold text-white tracking-tight">AI dApp Bootstrapper</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Instantly scaffold full-stack Web3 dApp boilerplate for Injective with TypeScript SDK hooks, wallet strategies, and Index vs Chain API integration.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500 font-mono">Server-side Gemini SDK</span>
          </div>
        </div>
      </div>

      {/* Preset Selector & Custom Prompt Box */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] font-mono">Select Architecture Template</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
            {presets.map((p) => {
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

      {/* AI Generated Result Viewer */}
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
          {/* Header */}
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

          {/* Dual API Roles Explanation */}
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

          {/* Generated Code Files Viewer */}
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xs overflow-hidden">
            {/* File Tabs */}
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

            {/* Code Content */}
            <pre className="p-4 text-xs font-mono text-gray-200 bg-[#050505] overflow-x-auto max-h-[420px] leading-relaxed">
              <code>{generatedResult.files[activeFileIndex]?.content}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
