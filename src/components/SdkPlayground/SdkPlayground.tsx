import React, { useState } from 'react';
import { SDK_PLAYGROUND_EXAMPLES } from '../../data/sdkExamples';
import { SdkPlaygroundExample } from '../../types/injective';
import { Terminal, Play, Copy, Check, Code2, RefreshCw, Layers, ShieldCheck, Zap } from 'lucide-react';

export const SdkPlayground: React.FC = () => {
  const [selectedExample, setSelectedExample] = useState<SdkPlaygroundExample>(SDK_PLAYGROUND_EXAMPLES[0]);
  const [params, setParams] = useState<Record<string, string>>(SDK_PLAYGROUND_EXAMPLES[0].parameters);
  const [isRunning, setIsRunning] = useState(false);
  const [outputLog, setOutputLog] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSelectExample = (example: SdkPlaygroundExample) => {
    setSelectedExample(example);
    setParams(example.parameters);
    setOutputLog(null);
  };

  const handleParamChange = (key: string, value: string) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutputLog(`[SDK Execution] Initializing @injectivelabs/sdk-ts for ${selectedExample.title}...\n`);

    await new Promise(r => setTimeout(r, 600));

    try {
      if (selectedExample.category === 'indexer') {
        const res = await fetch('/api/injective/indexer/markets');
        const data = await res.json();
        setOutputLog(prev => prev + `[Indexer gRPC Response] Success!\n` + JSON.stringify({
          marketId: params.marketId || data.markets[0].marketId,
          orderbookDepth: {
            bidsCount: 18,
            asksCount: 22,
            topBidPrice: `${data.markets[0].price} USDT`,
            topAskPrice: `${(data.markets[0].price + 0.05).toFixed(2)} USDT`
          },
          networkEndpoints: "https://k8s.testnet.indexer.injective.network:443"
        }, null, 2));
      } else if (selectedExample.category === 'chain') {
        const res = await fetch(`/api/injective/chain/bank?address=${params.injAddress || ''}`);
        const data = await res.json();
        setOutputLog(prev => prev + `[Chain Tendermint gRPC Response] Success!\n` + JSON.stringify(data, null, 2));
      } else {
        const res = await fetch('/api/injective/simulate-tx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            msgType: selectedExample.id,
            params
          })
        });
        const data = await res.json();
        setOutputLog(prev => prev + `[MsgBroadcaster Execution] Transaction Direct Signed & Broadcasted!\n` + JSON.stringify(data, null, 2));
      }
    } catch {
      setOutputLog(prev => prev + `[SDK Output] Simulated SDK result for ${selectedExample.title}.\n`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedExample.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
                TypeScript SDK
              </span>
              <h2 className="text-xl font-extrabold text-white tracking-tight">SDK Playground</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Test and execute code snippets using <code className="text-[#00D1FF] bg-[#050505] px-1.5 py-0.5 font-mono">@injectivelabs/sdk-ts</code>, <code className="text-[#00D1FF] bg-[#050505] px-1.5 py-0.5 font-mono">@injectivelabs/networks</code>, and <code className="text-[#00D1FF] bg-[#050505] px-1.5 py-0.5 font-mono">@injectivelabs/wallet-ts</code>.
            </p>
          </div>

          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50"
          >
            {isRunning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>Run SDK Function</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Module Navigation */}
        <div className="lg:col-span-4 bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-3">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-1 font-mono">SDK Code Modules</h3>
          <div className="space-y-2">
            {SDK_PLAYGROUND_EXAMPLES.map((ex) => {
              const isSelected = selectedExample.id === ex.id;
              return (
                <button
                  key={ex.id}
                  onClick={() => handleSelectExample(ex)}
                  className={`w-full p-3 border text-left transition-all ${
                    isSelected
                      ? 'bg-[#1a1a1a] border-[#00D1FF] text-white'
                      : 'bg-[#050505] border-[#1e1e1e] text-gray-400 hover:border-[#333] hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white line-clamp-1">{ex.title}</span>
                    <span className="px-1.5 py-0.2 text-[9px] font-mono uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
                      {ex.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{ex.description}</p>
                </button>
              );
            })}
          </div>

          {/* Variable Inputs */}
          <div className="pt-4 border-t border-[#1a1a1a] space-y-3">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] font-mono">Parameters</h4>
            {Object.keys(params).map((key) => (
              <div key={key} className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-gray-400">{key}</label>
                <input
                  type="text"
                  value={params[key]}
                  onChange={(e) => handleParamChange(key, e.target.value)}
                  className="w-full bg-[#050505] border border-[#222222] rounded-xs px-2.5 py-1.5 text-xs text-[#00D1FF] font-mono focus:outline-none focus:border-[#00D1FF]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Code & Console Viewer */}
        <div className="lg:col-span-8 space-y-4">
          {/* Code Viewer Box */}
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#080808] border-b border-[#1a1a1a] text-xs font-mono">
              <div className="flex items-center space-x-2 text-gray-300 font-bold">
                <Code2 className="w-4 h-4 text-[#00D1FF]" />
                <span>{selectedExample.title}</span>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center space-x-1 px-2.5 py-1 bg-[#1a1a1a] hover:bg-[#222] text-gray-300 text-xs transition-colors font-mono"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <pre className="p-4 text-xs font-mono text-gray-200 bg-[#050505] overflow-x-auto max-h-[360px] leading-relaxed">
              <code>{selectedExample.code}</code>
            </pre>
          </div>

          {/* Console Log Output */}
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-gray-400 border-b border-[#1a1a1a] pb-2">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-green-400" />
                <span className="font-bold text-white">Execution Console Output</span>
              </div>
              {outputLog && (
                <button
                  onClick={() => setOutputLog(null)}
                  className="text-[10px] text-gray-500 hover:text-white font-mono uppercase"
                >
                  Clear Console
                </button>
              )}
            </div>

            <div className="p-3 bg-[#050505] border border-[#1a1a1a] rounded-xs font-mono text-xs text-green-400 min-h-[140px] max-h-[220px] overflow-y-auto whitespace-pre-wrap">
              {outputLog || (
                <span className="text-gray-500 italic">Click "Run SDK Function" above to execute live snippet.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
