import React, { useState } from 'react';
import { ConnectedWallet, WalletType } from '../types/injective';
import { X, Check, Copy, ExternalLink, ShieldCheck, Zap, RefreshCw, Key, Wallet, AlertCircle } from 'lucide-react';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: ConnectedWallet;
  setWallet: React.Dispatch<React.SetStateAction<ConnectedWallet>>;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  wallet,
  setWallet
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [isFauceting, setIsFauceting] = useState(false);
  const [faucetMsg, setFaucetMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const walletOptions: { type: WalletType; name: string; iconBg: string; desc: string; supported: boolean }[] = [
    { type: 'keplr', name: 'Keplr Wallet', iconBg: 'from-purple-500 to-indigo-600', desc: 'Native Cosmos SDK wallet with Injective chain support', supported: true },
    { type: 'leap', name: 'Leap Cosmos Wallet', iconBg: 'from-emerald-500 to-teal-600', desc: 'Modern interchain wallet for Injective DeFi', supported: true },
    { type: 'metamask', name: 'MetaMask (EIP-712)', iconBg: 'from-amber-500 to-orange-600', desc: 'EVM wallet signing Injective transactions via EIP-712 typed data', supported: true },
    { type: 'cosmostation', name: 'Cosmostation', iconBg: 'from-blue-500 to-cyan-600', desc: 'Enterprise Cosmos & Injective wallet provider', supported: true },
    { type: 'privateKey', name: 'Dev PrivateKey Simulator', iconBg: 'from-rose-500 to-pink-600', desc: 'Injective Testnet keypair for instant local dApp testing', supported: true }
  ];

  const handleSelectWallet = (type: WalletType, name: string) => {
    setWallet(prev => ({
      ...prev,
      type,
      name,
      isConnected: true
    }));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleRequestFaucet = async () => {
    setIsFauceting(true);
    setFaucetMsg(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      setWallet(prev => ({
        ...prev,
        balanceInj: prev.balanceInj + 10.0
      }));
      setFaucetMsg("Success! 10.0 Testnet INJ added to your balance.");
    } catch {
      setFaucetMsg("Faucet request failed. Please try again.");
    } finally {
      setIsFauceting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs w-full max-w-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a1a1a] bg-[#080808]">
          <div className="flex items-center space-x-2">
            <Wallet className="w-5 h-5 text-[#00D1FF]" />
            <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono">Injective Wallet Integration</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 hover:bg-[#1a1a1a] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Active Account Overview Card */}
          <div className="p-4 bg-[#050505] border border-[#1a1a1a] rounded-xs space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Connected Account</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D1FF] animate-pulse"></span>
                Active: {wallet.name}
              </span>
            </div>

            {/* Injective Bech33 Address */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center justify-between">
                <span>Injective Address (Bech33)</span>
                {copied === 'inj' && <span className="text-xs text-green-400 font-bold">Copied!</span>}
              </label>
              <div className="flex items-center space-x-2 bg-[#0a0a0a] px-3 py-2 border border-[#1a1a1a] text-xs text-[#00D1FF] justify-between">
                <span className="truncate">{wallet.injAddress}</span>
                <button
                  onClick={() => copyToClipboard(wallet.injAddress, 'inj')}
                  className="text-gray-400 hover:text-[#00D1FF] p-1"
                >
                  {copied === 'inj' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Ethereum Hex Address Derivation */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center justify-between">
                <span>Derived Ethereum Hex Address (EIP-712 / EVM)</span>
                {copied === 'eth' && <span className="text-xs text-green-400 font-bold">Copied!</span>}
              </label>
              <div className="flex items-center space-x-2 bg-[#0a0a0a] px-3 py-2 border border-[#1a1a1a] text-xs text-[#0057FF] justify-between">
                <span className="truncate">{wallet.ethAddress}</span>
                <button
                  onClick={() => copyToClipboard(wallet.ethAddress, 'eth')}
                  className="text-gray-400 hover:text-[#0057FF] p-1"
                >
                  {copied === 'eth' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Subaccount ID */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center justify-between">
                <span>Default Subaccount ID (0x...000)</span>
                {copied === 'subaccount' && <span className="text-xs text-green-400 font-bold">Copied!</span>}
              </label>
              <div className="flex items-center space-x-2 bg-[#0a0a0a] px-3 py-2 border border-[#1a1a1a] text-xs text-gray-300 justify-between">
                <span className="truncate">{wallet.subaccountId}</span>
                <button
                  onClick={() => copyToClipboard(wallet.subaccountId, 'subaccount')}
                  className="text-gray-400 hover:text-white p-1"
                >
                  {copied === 'subaccount' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Testnet Balances Grid */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-2.5 bg-[#0a0a0a] border border-[#1a1a1a] text-center">
                <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">INJ Balance</p>
                <p className="text-sm font-bold text-white mt-0.5">{wallet.balanceInj.toFixed(2)} INJ</p>
              </div>
              <div className="p-2.5 bg-[#0a0a0a] border border-[#1a1a1a] text-center">
                <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">USDT Balance</p>
                <p className="text-sm font-bold text-white mt-0.5">${wallet.balanceUsdt.toLocaleString()}</p>
              </div>
              <div className="p-2.5 bg-[#0a0a0a] border border-[#1a1a1a] text-center">
                <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">ATOM Balance</p>
                <p className="text-sm font-bold text-white mt-0.5">{wallet.balanceAtom.toFixed(1)} ATOM</p>
              </div>
            </div>

            {/* Testnet Faucet Trigger Button */}
            <div className="pt-2">
              <button
                onClick={handleRequestFaucet}
                disabled={isFauceting}
                className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-[#00D1FF]/10 hover:bg-[#00D1FF]/20 border border-[#00D1FF]/40 text-[#00D1FF] text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-50"
              >
                {isFauceting ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#00D1FF]" />
                ) : (
                  <Zap className="w-4 h-4 text-[#00D1FF]" />
                )}
                <span>Request +10 Testnet INJ from Faucet</span>
              </button>
              {faucetMsg && (
                <p className="text-xs text-green-400 text-center mt-1 font-medium">{faucetMsg}</p>
              )}
            </div>
          </div>

          {/* Wallet Provider Choice List */}
          <div className="space-y-3 font-mono">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Switch Wallet Provider</h3>
            <div className="grid gap-2.5">
              {walletOptions.map((opt) => {
                const isSelected = wallet.type === opt.type;
                return (
                  <button
                    key={opt.type}
                    onClick={() => handleSelectWallet(opt.type, opt.name)}
                    className={`flex items-start space-x-3 p-3 border text-left transition-all ${
                      isSelected
                        ? 'bg-[#1a1a1a] border-[#00D1FF] text-white'
                        : 'bg-[#050505] border-[#1e1e1e] hover:border-[#333]'
                    }`}
                  >
                    <div className="w-9 h-9 bg-[#111111] border border-[#333] flex items-center justify-center text-[#00D1FF] shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{opt.name}</span>
                        {isSelected && (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
                            Connected
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#1a1a1a] bg-[#080808] flex items-center justify-between font-mono">
          {wallet.isConnected ? (
            <button
              onClick={() => {
                setWallet(prev => ({ ...prev, isConnected: false }));
                onClose();
              }}
              className="px-4 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Disconnect Wallet
            </button>
          ) : (
            <div></div>
          )}
          <button
            onClick={onClose}
            className="px-6 py-1.5 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
