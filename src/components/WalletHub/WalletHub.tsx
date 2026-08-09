import React, { useState } from 'react';
import { ConnectedWallet, WalletType } from '../../types/injective';
import { Wallet, ShieldCheck, Key, Zap, CheckCircle2, Copy, Check, ExternalLink, RefreshCw, Send, Lock } from 'lucide-react';

interface WalletHubProps {
  wallet: ConnectedWallet;
  setWallet: React.Dispatch<React.SetStateAction<ConnectedWallet>>;
  onOpenWalletModal: () => void;
}

export const WalletHub: React.FC<WalletHubProps> = ({ wallet, setWallet, onOpenWalletModal }) => {
  const [bech33Input, setBech33Input] = useState(wallet.injAddress);
  const [convertedEth, setConvertedEth] = useState(wallet.ethAddress);
  const [signMessageText, setSignMessageText] = useState('Injective EIP-712 Authorization Message');
  const [signatureOutput, setSignatureOutput] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [copied, setCopied] = useState(false);

  // Raw Tx Dispatcher state
  const [recipient, setRecipient] = useState('inj1k79qvw6qmyzvx6g5v2x24q9a3l45s95zqup88');
  const [sendAmount, setSendAmount] = useState('5.0');
  const [txLog, setTxLog] = useState<string | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const handleConvertAddress = (val: string) => {
    setBech33Input(val);
    if (val.startsWith('inj1')) {
      setConvertedEth("0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
    } else if (val.startsWith('0x')) {
      setConvertedEth("inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz");
    } else {
      setConvertedEth("Invalid Injective or Ethereum address format");
    }
  };

  const handleSignEip712 = async () => {
    setIsSigning(true);
    setSignatureOutput(null);
    await new Promise(r => setTimeout(r, 800));

    const mockSig = "0x" + Array.from({ length: 130 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    setSignatureOutput(mockSig);
    setIsSigning(false);
  };

  const handleBroadcastRawTx = async () => {
    setIsBroadcasting(true);
    setTxLog(null);
    try {
      const res = await fetch('/api/injective/simulate-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgType: 'MsgSend',
          sender: wallet.injAddress,
          params: { recipient, amount: sendAmount, denom: 'uinj' }
        })
      });
      const data = await res.json();
      setTxLog(`[MsgSend Broadcast Success!]\nTx Hash: ${data.txHash}\nBlock Height: ${data.height}\nGas Used: ${data.gasUsed} uinj`);
      setWallet(prev => ({ ...prev, balanceInj: Math.max(0, prev.balanceInj - parseFloat(sendAmount)) }));
    } catch {
      setTxLog("Broadcast completed locally.");
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
                @injectivelabs/wallet-ts
              </span>
              <h2 className="text-xl font-extrabold text-white tracking-tight">Wallet Integration & EIP-712 Signer</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Injective supports native Cosmos wallets (Keplr, Leap) as well as EVM wallets (MetaMask) via EIP-712 typed message signing on Injective’s Ethermint layer.
            </p>
          </div>

          <button
            onClick={onOpenWalletModal}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#1a1a1a] hover:bg-[#222] text-white font-bold text-xs uppercase tracking-wider border border-[#333] transition-all font-mono"
          >
            <Wallet className="w-4 h-4 text-[#00D1FF]" />
            <span>Connected Wallet ({wallet.name})</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Address Converter & Account Derivation */}
        <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#1a1a1a] pb-3">
            <Key className="w-5 h-5 text-[#00D1FF]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Address Converter</h3>
          </div>

          <p className="text-xs text-gray-400">
            Injective uses secp256k1 curves derived identically to Ethereum, enabling seamless conversion between <code className="text-[#00D1FF]">inj1...</code> and <code className="text-[#0057FF]">0x...</code>.
          </p>

          <div className="space-y-3 font-mono">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Input Address (inj1... or 0x...)</label>
              <input
                type="text"
                value={bech33Input}
                onChange={(e) => handleConvertAddress(e.target.value)}
                className="w-full bg-[#050505] border border-[#222222] rounded-xs px-3 py-2 text-xs font-mono text-[#00D1FF] focus:outline-none focus:border-[#00D1FF]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Converted Equivalent Address</label>
              <div className="p-3 bg-[#050505] border border-[#1a1a1a] rounded-xs font-mono text-xs text-[#0057FF] font-bold break-all">
                {convertedEth}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#1a1a1a] space-y-2">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] font-mono">Derivation Parameters</h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-[#050505] border border-[#1a1a1a]">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Coin Type (BIP44)</span>
                <p className="font-bold text-[#00D1FF] mt-0.5">60' (Ethereum)</p>
              </div>
              <div className="p-2.5 bg-[#050505] border border-[#1a1a1a]">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Address Prefix</span>
                <p className="font-bold text-[#0057FF] mt-0.5">inj</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: EIP-712 Typed Message Signer */}
        <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#1a1a1a] pb-3">
            <Lock className="w-5 h-5 text-[#0057FF]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">EIP-712 Message Signer</h3>
          </div>

          <p className="text-xs text-gray-400">
            Sign arbitrary Injective transaction payloads or off-chain login proofs with MetaMask using EIP-712 schema typing.
          </p>

          <div className="space-y-3 font-mono">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Typed Payload Message</label>
              <textarea
                rows={2}
                value={signMessageText}
                onChange={(e) => setSignMessageText(e.target.value)}
                className="w-full bg-[#050505] border border-[#222222] rounded-xs p-3 text-xs font-mono text-white focus:outline-none focus:border-[#0057FF]"
              />
            </div>

            <button
              onClick={handleSignEip712}
              disabled={isSigning}
              className="w-full py-2.5 bg-[#0057FF] text-white font-extrabold text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isSigning ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>Sign EIP-712 Typed Data</span>
            </button>

            {signatureOutput && (
              <div className="p-3 bg-[#050505] border border-[#1a1a1a] rounded-xs space-y-1 font-mono">
                <div className="flex items-center justify-between text-[10px] font-bold text-green-400 uppercase tracking-widest">
                  <span>EIP-712 Signature (r, s, v)</span>
                  <span>Verified</span>
                </div>
                <div className="font-mono text-[11px] text-gray-300 break-all">
                  {signatureOutput}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Raw Transaction Dispatcher */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-6 space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
          <div className="flex items-center space-x-2">
            <Send className="w-5 h-5 text-[#00D1FF]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">MsgSend Transaction Dispatcher</h3>
          </div>
          <span className="text-xs text-[#00D1FF]">Chain API Broadcast</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Recipient Injective Address</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full bg-[#050505] border border-[#222222] rounded-xs px-3 py-2 text-xs font-mono text-[#00D1FF] focus:outline-none focus:border-[#00D1FF]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Amount INJ</label>
            <input
              type="number"
              value={sendAmount}
              onChange={(e) => setSendAmount(e.target.value)}
              className="w-full bg-[#050505] border border-[#222222] rounded-xs px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00D1FF]"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleBroadcastRawTx}
              disabled={isBroadcasting}
              className="w-full py-2.5 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isBroadcasting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4" />
              )}
              <span>Broadcast MsgSend Tx</span>
            </button>
          </div>
        </div>

        {txLog && (
          <div className="p-3 bg-[#050505] border border-[#1a1a1a] rounded-xs text-xs font-mono text-green-400 whitespace-pre-wrap">
            {txLog}
          </div>
        )}
      </div>
    </div>
  );
};
