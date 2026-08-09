import React from 'react';
import { ConnectedWallet, InjectiveNetwork } from '../types/injective';
import { Wallet, Globe, Cpu, Layers, LayoutDashboard, Terminal, Sparkles, ChevronDown, Home } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  network: InjectiveNetwork;
  setNetwork: (net: InjectiveNetwork) => void;
  wallet: ConnectedWallet;
  onOpenWalletModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  network,
  setNetwork,
  wallet,
  onOpenWalletModal
}) => {
  const tabs = [
    { id: 'landing', label: 'Landing', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'api-explorer', label: 'API Explorer', icon: Layers },
    { id: 'sdk-playground', label: 'SDK Playground', icon: Terminal },
    { id: 'wallet-hub', label: 'Wallet & Tx Hub', icon: Wallet },
    { id: 'ai-scaffolding', label: 'AI Scaffolding', icon: Sparkles, badge: 'Gemini 3.6' }
  ];

  return (
    <header className="bg-[#080808] border-b border-[#1a1a1a] sticky top-0 z-40">
      {/* Top Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <button 
            onClick={() => setCurrentTab('landing')}
            className="flex items-center space-x-3 text-left focus:outline-none group"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-[#00D1FF] to-[#0057FF] rounded-sm rotate-45 flex items-center justify-center shrink-0 shadow-md shadow-[#00D1FF]/20 group-hover:scale-105 transition-transform">
              <Cpu className="w-4 h-4 text-black -rotate-45" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-extrabold text-white tracking-tighter group-hover:text-[#00D1FF] transition-colors">
                  JR.'S <span className="text-[#00D1FF]">STUDIO</span>
                </h1>
                <span className="px-2 py-0.5 text-[9px] font-mono uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30 rounded-xs">
                  v1.12.4
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold">Injective Developer Platform</p>
            </div>
          </button>

          {/* Right Controls: Network Selector & Wallet Button */}
          <div className="flex items-center space-x-3">
            {/* Network Selector */}
            <div className="relative group">
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-[#111111] border border-[#222222] rounded-xs text-xs text-slate-200 cursor-pointer hover:border-[#333333] transition-colors font-mono">
                <Globe className="w-3.5 h-3.5 text-[#00D1FF]" />
                <span className="uppercase text-[11px] font-bold">{network}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <div className="absolute right-0 mt-1 w-36 bg-[#0a0a0a] border border-[#222222] rounded-xs shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-150 z-50">
                {(['testnet', 'mainnet', 'devnet'] as InjectiveNetwork[]).map((net) => (
                  <button
                    key={net}
                    onClick={() => setNetwork(net)}
                    className={`w-full text-left px-3 py-2 text-xs font-mono uppercase hover:bg-[#1a1a1a] flex items-center justify-between ${
                      network === net ? 'text-[#00D1FF] bg-[#111111]' : 'text-gray-400'
                    }`}
                  >
                    <span>{net}</span>
                    {network === net && <span className="w-1.5 h-1.5 rounded-full bg-[#00D1FF]"></span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Connected Wallet Button */}
            <button
              onClick={onOpenWalletModal}
              className={`flex items-center space-x-2.5 px-4 py-2 rounded-xs transition-all text-xs font-mono uppercase font-bold ${
                wallet.isConnected 
                  ? 'bg-[#1a1a1a] border border-[#333333] hover:border-[#00D1FF]/60 text-white hover:bg-[#222222]' 
                  : 'bg-[#00D1FF] text-black hover:bg-white shadow-md shadow-[#00D1FF]/20'
              }`}
            >
              {wallet.isConnected ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="font-bold text-gray-200 hover:text-[#00D1FF] transition-colors">
                    {wallet.injAddress.slice(0, 6)}...{wallet.injAddress.slice(-4)}
                  </span>
                  <span className="px-2 py-0.5 bg-[#050505] text-[#00D1FF] text-[10px] font-bold border border-[#222222]">
                    {wallet.balanceInj.toFixed(1)} INJ
                  </span>
                </>
              ) : (
                <>
                  <Wallet className="w-4 h-4" />
                  <span>Connect Wallet</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex space-x-2 overflow-x-auto scrollbar-none border-t border-[#1a1a1a] pt-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 text-xs uppercase tracking-widest font-bold whitespace-nowrap transition-all border-b-2 ${
                  isActive
                    ? 'text-[#00D1FF] border-[#00D1FF] bg-[#0c0c0c]'
                    : 'text-gray-400 border-transparent hover:text-white hover:bg-[#0c0c0c]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#00D1FF]' : 'text-gray-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="px-1.5 py-0.2 text-[9px] font-bold bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30 ml-1">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
