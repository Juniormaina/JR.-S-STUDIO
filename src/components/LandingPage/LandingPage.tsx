import React from 'react';
import { MarketItem, ConnectedWallet } from '../../types/injective';
import { 
  Wallet, 
  Cpu, 
  Layers, 
  Terminal, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Activity, 
  Code2, 
  Globe, 
  CheckCircle2, 
  Lock, 
  TrendingUp,
  Key,
  BarChart2
} from 'lucide-react';

interface LandingPageProps {
  markets: MarketItem[];
  wallet: ConnectedWallet;
  onOpenWalletModal: () => void;
  onEnterStudio: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  markets,
  wallet,
  onOpenWalletModal,
  onEnterStudio
}) => {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans">
      {/* Top Banner Ticker */}
      <div className="bg-[#080808] border-b border-[#1a1a1a] py-2 px-4 overflow-x-auto scrollbar-none font-mono text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between space-x-6 min-w-max">
          <div className="flex items-center space-x-2 text-[#00D1FF] font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-ping"></span>
            <span>Injective Testnet Live Feed</span>
          </div>

          <div className="flex items-center space-x-6">
            {markets.slice(0, 5).map((m) => (
              <div key={m.ticker} className="flex items-center space-x-2">
                <span className="text-gray-400 font-bold">{m.ticker}</span>
                <span className="text-white">${m.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                <span className={m.change24h >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>

          <div className="text-gray-500 uppercase tracking-widest text-[10px]">
            Block Time: 0.85s • 10k+ TPS
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 border-b border-[#1a1a1a] overflow-hidden">
        {/* Background Subtle Gradient Lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#00D1FF]/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute top-1/3 right-10 w-[400px] h-[250px] bg-[#0057FF]/5 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#111111] border border-[#222222] rounded-xs font-mono text-xs text-[#00D1FF] uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" />
            <span>Next-Gen Injective Developer Platform</span>
            <span className="text-gray-600">|</span>
            <span className="text-gray-300">v1.12 SDK Ready</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white uppercase leading-none font-sans">
            JR.'S <span className="text-[#00D1FF]">STUDIO</span>
          </h1>

          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto font-normal leading-relaxed">
            The premier Web3 development console & real-time trading environment for Injective. Connect your wallet to access live market orderbooks, SDK code playgrounds, and AI-powered scaffolding.
          </p>

          {/* Wallet Access CTA Box */}
          <div className="pt-4 max-w-xl mx-auto space-y-4">
            <div className="p-6 bg-[#0a0a0a] border border-[#1e1e1e] rounded-xs shadow-2xl space-y-4 font-mono">
              <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
                <div className="flex items-center space-x-2 text-xs text-gray-400 uppercase font-bold tracking-wider">
                  <Lock className="w-4 h-4 text-[#00D1FF]" />
                  <span>Wallet Access Gate</span>
                </div>
                {wallet.isConnected ? (
                  <span className="px-2 py-0.5 text-[10px] bg-green-500/10 text-green-400 border border-green-500/30 uppercase font-bold">
                    Wallet Connected
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30 uppercase font-bold">
                    Authentication Required
                  </span>
                )}
              </div>

              {wallet.isConnected ? (
                <div className="space-y-3">
                  <div className="p-3 bg-[#050505] border border-[#1a1a1a] text-left text-xs space-y-1">
                    <span className="text-gray-500 text-[10px] uppercase font-bold">Connected Address</span>
                    <p className="text-[#00D1FF] font-bold truncate">{wallet.injAddress}</p>
                    <p className="text-gray-400 text-[10px]">Balance: {wallet.balanceInj} INJ</p>
                  </div>
                  <button
                    onClick={onEnterStudio}
                    className="w-full py-3.5 bg-[#00D1FF] text-black font-extrabold text-sm uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-[#00D1FF]/10"
                  >
                    <span>Enter Jr.'s Studio Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-gray-400 text-left">
                    Connect Keplr, Leap, or MetaMask (EIP-712) to unlock the full workspace and execute live transactions.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={onOpenWalletModal}
                      className="py-3 px-4 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center space-x-2"
                    >
                      <Wallet className="w-4 h-4" />
                      <span>Connect Wallet</span>
                    </button>
                    <button
                      onClick={onEnterStudio}
                      className="py-3 px-4 bg-[#1a1a1a] hover:bg-[#222222] text-white font-bold text-xs uppercase tracking-widest border border-[#333333] transition-colors flex items-center justify-center space-x-2"
                    >
                      <Zap className="w-4 h-4 text-[#00D1FF]" />
                      <span>Demo Mode</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Supported Wallets Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
              <span>Supported Providers:</span>
              <span className="px-2 py-0.5 bg-[#0a0a0a] border border-[#1a1a1a] text-gray-300">Keplr</span>
              <span className="px-2 py-0.5 bg-[#0a0a0a] border border-[#1a1a1a] text-gray-300">Leap</span>
              <span className="px-2 py-0.5 bg-[#0a0a0a] border border-[#1a1a1a] text-gray-300">MetaMask (EIP-712)</span>
              <span className="px-2 py-0.5 bg-[#0a0a0a] border border-[#1a1a1a] text-gray-300">Cosmostation</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Modules Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-mono text-[#00D1FF] uppercase tracking-[0.25em] font-bold">Comprehensive Developer Tooling</h2>
          <p className="text-2xl font-extrabold text-white tracking-tight uppercase">Platform Capabilities</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Module 1 */}
          <div className="p-6 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#00D1FF]/50 transition-all rounded-xs space-y-4 group">
            <div className="w-10 h-10 bg-[#00D1FF]/10 border border-[#00D1FF]/30 flex items-center justify-center text-[#00D1FF] group-hover:bg-[#00D1FF] group-hover:text-black transition-colors">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-tight">Trading Console</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Execute simulated spot orders on Injective orderbook depth, view real-time candles, and track portfolio asset breakdowns.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase border-t border-[#1a1a1a]">
              <span>Feature</span>
              <span className="text-[#00D1FF]">Orderbook & Charting</span>
            </div>
          </div>

          {/* Module 2 */}
          <div className="p-6 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#00D1FF]/50 transition-all rounded-xs space-y-4 group">
            <div className="w-10 h-10 bg-[#00D1FF]/10 border border-[#00D1FF]/30 flex items-center justify-center text-[#00D1FF] group-hover:bg-[#00D1FF] group-hover:text-black transition-colors">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-tight">API Explorer</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Benchmark Indexer API Redis streams against Tendermint Chain API queries for spot orderbook depth, balances, and block metrics.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase border-t border-[#1a1a1a]">
              <span>Feature</span>
              <span className="text-[#00D1FF]">gRPC Benchmarking</span>
            </div>
          </div>

          {/* Module 3 */}
          <div className="p-6 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#00D1FF]/50 transition-all rounded-xs space-y-4 group">
            <div className="w-10 h-10 bg-[#00D1FF]/10 border border-[#00D1FF]/30 flex items-center justify-center text-[#00D1FF] group-hover:bg-[#00D1FF] group-hover:text-black transition-colors">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-tight">SDK Playground</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Run executable TypeScript code blocks using <code className="text-[#00D1FF]">@injectivelabs/sdk-ts</code> with live parameter controls and output logs.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase border-t border-[#1a1a1a]">
              <span>Feature</span>
              <span className="text-[#00D1FF]">Live Code Execution</span>
            </div>
          </div>

          {/* Module 4 */}
          <div className="p-6 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#00D1FF]/50 transition-all rounded-xs space-y-4 group">
            <div className="w-10 h-10 bg-[#00D1FF]/10 border border-[#00D1FF]/30 flex items-center justify-center text-[#00D1FF] group-hover:bg-[#00D1FF] group-hover:text-black transition-colors">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-tight">AI Bootstrapper</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Generate tailored dApp boilerplate using Gemini 3.6 Flash configured with Injective TypeScript SDK handlers and EIP-712 typing.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase border-t border-[#1a1a1a]">
              <span>Feature</span>
              <span className="text-[#00D1FF]">Gemini 3.6 Code AI</span>
            </div>
          </div>

          {/* Module 5 */}
          <div className="p-6 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#00D1FF]/50 transition-all rounded-xs space-y-4 group">
            <div className="w-10 h-10 bg-[#00D1FF]/10 border border-[#00D1FF]/30 flex items-center justify-center text-[#00D1FF] group-hover:bg-[#00D1FF] group-hover:text-black transition-colors">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-tight">Wallet & EIP-712 Hub</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Convert Bech33 (<code className="text-[#00D1FF]">inj1...</code>) addresses to EVM Hex (<code className="text-[#0057FF]">0x...</code>) and sign arbitrary EIP-712 typed data payloads.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase border-t border-[#1a1a1a]">
              <span>Feature</span>
              <span className="text-[#00D1FF]">Address Derivation & Signing</span>
            </div>
          </div>

          {/* Module 6 */}
          <div className="p-6 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#00D1FF]/50 transition-all rounded-xs space-y-4 group">
            <div className="w-10 h-10 bg-[#00D1FF]/10 border border-[#00D1FF]/30 flex items-center justify-center text-[#00D1FF] group-hover:bg-[#00D1FF] group-hover:text-black transition-colors">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-tight">Testnet Faucet</h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Instantly top up your wallet with +10.0 Testnet INJ to test order submissions, gas execution, and smart contract calls.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase border-t border-[#1a1a1a]">
              <span>Feature</span>
              <span className="text-[#00D1FF]">Instant Test Tokens</span>
            </div>
          </div>
        </div>
      </section>

      {/* Enter Studio Bottom CTA */}
      <section className="py-12 bg-[#080808] border-t border-[#1a1a1a]">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-tight">Ready to Build or Trade on Injective?</h2>
          <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto">
            Connect your Web3 wallet or launch in Demo Mode to access all tools in Jr.'s Studio.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onOpenWalletModal}
              className="px-6 py-3.5 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center space-x-2"
            >
              <Wallet className="w-4 h-4" />
              <span>Connect Wallet Now</span>
            </button>
            <button
              onClick={onEnterStudio}
              className="px-6 py-3.5 bg-[#1a1a1a] hover:bg-[#222222] text-white font-bold text-xs uppercase tracking-widest border border-[#333333] transition-colors flex items-center space-x-2"
            >
              <span>Explore Workspace</span>
              <ArrowRight className="w-4 h-4 text-[#00D1FF]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
