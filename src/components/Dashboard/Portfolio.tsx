import React, { useState } from 'react';
import { ConnectedWallet, ValidatorDelegation, OpenPosition } from '../../types/injective';
import { MOCK_VALIDATORS, MOCK_POSITIONS } from '../../data/mockInjectiveData';
import { Wallet, Shield, PieChart, Coins, ExternalLink, Award, CheckCircle, RefreshCw } from 'lucide-react';

interface PortfolioProps {
  wallet: ConnectedWallet;
  userOrders: Array<{
    ticker: string;
    type: 'BUY' | 'SELL';
    price: number;
    quantity: number;
    total: number;
  }>;
}

export const Portfolio: React.FC<PortfolioProps> = ({ wallet, userOrders }) => {
  const [activeTab, setActiveTab] = useState<'balances' | 'positions' | 'staking' | 'orders'>('balances');
  const [validators, setValidators] = useState<ValidatorDelegation[]>(MOCK_VALIDATORS);
  const [claiming, setClaiming] = useState<string | null>(null);

  const handleClaimRewards = (valAddr: string) => {
    setClaiming(valAddr);
    setTimeout(() => {
      setValidators(prev => prev.map(v => v.validatorAddress === valAddr ? { ...v, unclaimedRewardsInj: 0 } : v));
      setClaiming(null);
    }, 1200);
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-4">
      {/* Portfolio Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-2">
          <Wallet className="w-4 h-4 text-[#00D1FF]" />
          <h3 className="text-xs font-bold text-white uppercase tracking-widest">Injective Portfolio</h3>
        </div>

        <div className="flex items-center space-x-1 bg-[#050505] p-1 border border-[#1a1a1a] text-xs font-mono">
          <button
            onClick={() => setActiveTab('balances')}
            className={`px-3 py-1.5 transition-colors uppercase font-bold text-[11px] ${activeTab === 'balances' ? 'bg-[#1a1a1a] text-[#00D1FF]' : 'text-gray-500 hover:text-white'}`}
          >
            Balances
          </button>
          <button
            onClick={() => setActiveTab('positions')}
            className={`px-3 py-1.5 transition-colors uppercase font-bold text-[11px] ${activeTab === 'positions' ? 'bg-[#1a1a1a] text-[#00D1FF]' : 'text-gray-500 hover:text-white'}`}
          >
            Positions ({MOCK_POSITIONS.length})
          </button>
          <button
            onClick={() => setActiveTab('staking')}
            className={`px-3 py-1.5 transition-colors uppercase font-bold text-[11px] ${activeTab === 'staking' ? 'bg-[#1a1a1a] text-[#00D1FF]' : 'text-gray-500 hover:text-white'}`}
          >
            Staking
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-1.5 transition-colors uppercase font-bold text-[11px] ${activeTab === 'orders' ? 'bg-[#1a1a1a] text-[#00D1FF]' : 'text-gray-500 hover:text-white'}`}
          >
            Orders ({userOrders.length})
          </button>
        </div>
      </div>

      {/* Tab 1: Bank Balances */}
      {activeTab === 'balances' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 bg-[#050505] border border-[#1a1a1a]">
              <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500">Total Net Worth</span>
              <p className="text-lg font-extrabold text-white mt-1 font-mono">
                ${(wallet.balanceInj * 24.85 + wallet.balanceUsdt + wallet.balanceAtom * 7.12).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-green-400 font-mono font-bold">+3.4% 24h</span>
            </div>

            <div className="p-3.5 bg-[#050505] border border-[#1a1a1a]">
              <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500">Main INJ Balance</span>
              <p className="text-lg font-extrabold text-[#00D1FF] mt-1 font-mono">
                {wallet.balanceInj.toFixed(3)} INJ
              </p>
              <span className="text-[10px] text-gray-500 font-mono">≈ ${(wallet.balanceInj * 24.85).toFixed(2)} USD</span>
            </div>

            <div className="p-3.5 bg-[#050505] border border-[#1a1a1a]">
              <span className="text-[9px] uppercase tracking-widest font-bold text-gray-500">USDT Quote Balance</span>
              <p className="text-lg font-extrabold text-indigo-300 mt-1 font-mono">
                ${wallet.balanceUsdt.toLocaleString()} USDT
              </p>
              <span className="text-[10px] text-gray-500 font-mono">Available Quote</span>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#1a1a1a] bg-[#050505]">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#080808] text-gray-500 text-[9px] uppercase tracking-widest border-b border-[#1a1a1a]">
                <tr>
                  <th className="p-3">Asset</th>
                  <th className="p-3">Denom / Contract</th>
                  <th className="p-3 text-right">Available Balance</th>
                  <th className="p-3 text-right">USD Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151515] text-gray-300">
                <tr>
                  <td className="p-3 font-bold text-white flex items-center space-x-2">
                    <Coins className="w-3.5 h-3.5 text-[#00D1FF]" />
                    <span>INJ (Native)</span>
                  </td>
                  <td className="p-3 text-gray-500">inj</td>
                  <td className="p-3 text-right font-bold text-[#00D1FF]">{wallet.balanceInj.toFixed(4)}</td>
                  <td className="p-3 text-right">${(wallet.balanceInj * 24.85).toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-white flex items-center space-x-2">
                    <Coins className="w-3.5 h-3.5 text-green-400" />
                    <span>USDT (Peggy)</span>
                  </td>
                  <td className="p-3 text-gray-500 truncate max-w-[120px]">peggy0xdAC17F...</td>
                  <td className="p-3 text-right font-bold text-green-400">{wallet.balanceUsdt.toLocaleString()}</td>
                  <td className="p-3 text-right">${wallet.balanceUsdt.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-white flex items-center space-x-2">
                    <Coins className="w-3.5 h-3.5 text-purple-400" />
                    <span>ATOM (IBC)</span>
                  </td>
                  <td className="p-3 text-gray-500 truncate max-w-[120px]">ibc/C4CFF46F...</td>
                  <td className="p-3 text-right font-bold text-purple-300">{wallet.balanceAtom.toFixed(2)}</td>
                  <td className="p-3 text-right">${(wallet.balanceAtom * 7.12).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Open Positions */}
      {activeTab === 'positions' && (
        <div className="overflow-x-auto border border-[#1a1a1a] bg-[#050505]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080808] text-gray-500 text-[9px] uppercase tracking-widest border-b border-[#1a1a1a]">
              <tr>
                <th className="p-3">Market</th>
                <th className="p-3">Side</th>
                <th className="p-3 text-right">Entry / Mark</th>
                <th className="p-3 text-right">Size / Margin</th>
                <th className="p-3 text-right">Unrealized PnL</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#151515]">
              {MOCK_POSITIONS.map((pos) => (
                <tr key={pos.id} className="text-gray-300">
                  <td className="p-3 font-bold text-white">{pos.ticker}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 text-[10px] font-bold border ${pos.type === 'LONG' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                      {pos.type} {pos.leverage}x
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div>${pos.entryPrice.toLocaleString()}</div>
                    <div className="text-[10px] text-[#00D1FF]">${pos.markPrice.toLocaleString()}</div>
                  </td>
                  <td className="p-3 text-right">
                    <div>{pos.size} Contracts</div>
                    <div className="text-[10px] text-gray-500">${pos.margin} USDT</div>
                  </td>
                  <td className="p-3 text-right">
                    <div className={pos.unrealizedPnl >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                      +${pos.unrealizedPnl}
                    </div>
                    <div className="text-[10px] text-green-400">+{pos.unrealizedPnlPercent}%</div>
                  </td>
                  <td className="p-3 text-center">
                    <button className="px-2.5 py-1 bg-[#1a1a1a] hover:bg-red-500/20 text-xs font-semibold text-red-400 border border-[#333]">
                      Close
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Staking Delegations */}
      {activeTab === 'staking' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {validators.map((val) => (
              <div key={val.validatorAddress} className="p-3.5 bg-[#050505] border border-[#1a1a1a] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{val.validatorName}</span>
                  <span className="text-[9px] font-bold font-mono uppercase px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/30">
                    {val.status}
                  </span>
                </div>
                <div className="text-xs font-mono space-y-1">
                  <div className="flex justify-between text-gray-500">
                    <span>Delegated</span>
                    <span className="text-[#00D1FF] font-bold">{val.delegatedInj} INJ</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Unclaimed</span>
                    <span className="text-green-400 font-bold">{val.unclaimedRewardsInj.toFixed(3)} INJ</span>
                  </div>
                </div>

                <button
                  onClick={() => handleClaimRewards(val.validatorAddress)}
                  disabled={val.unclaimedRewardsInj <= 0 || claiming === val.validatorAddress}
                  className="w-full py-1.5 bg-[#1a1a1a] hover:bg-[#00D1FF]/20 border border-[#333] text-[#00D1FF] text-xs font-mono font-bold flex items-center justify-center space-x-1 transition-all disabled:opacity-40"
                >
                  {claiming === val.validatorAddress ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Award className="w-3.5 h-3.5" />
                  )}
                  <span>Claim Rewards</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Recent Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-2">
          {userOrders.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-xs font-mono bg-[#050505] border border-[#1a1a1a]">
              No recent orders placed in this session. Submit a trade via the trade form!
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#1a1a1a] bg-[#050505]">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#080808] text-gray-500 text-[9px] uppercase tracking-widest border-b border-[#1a1a1a]">
                  <tr>
                    <th className="p-3">Ticker</th>
                    <th className="p-3">Side</th>
                    <th className="p-3 text-right">Price</th>
                    <th className="p-3 text-right">Quantity</th>
                    <th className="p-3 text-right">Total</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#151515]">
                  {userOrders.map((ord, idx) => (
                    <tr key={idx} className="text-gray-300">
                      <td className="p-3 font-bold text-white">{ord.ticker}</td>
                      <td className="p-3 font-bold">
                        <span className={ord.type === 'BUY' ? 'text-green-400' : 'text-red-400'}>
                          {ord.type}
                        </span>
                      </td>
                      <td className="p-3 text-right">${ord.price.toFixed(2)}</td>
                      <td className="p-3 text-right">{ord.quantity}</td>
                      <td className="p-3 text-right">${ord.total.toFixed(2)}</td>
                      <td className="p-3 text-center text-green-400 font-bold">Filled / Live</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
