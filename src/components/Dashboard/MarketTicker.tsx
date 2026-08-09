import React from 'react';
import { MarketItem } from '../../types/injective';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface MarketTickerProps {
  markets: MarketItem[];
  selectedMarket: MarketItem;
  onSelectMarket: (market: MarketItem) => void;
}

export const MarketTicker: React.FC<MarketTickerProps> = ({
  markets,
  selectedMarket,
  onSelectMarket
}) => {
  return (
    <div className="bg-[#0a0a0a] border-b border-[#1a1a1a] px-4 py-2.5 overflow-x-auto scrollbar-none">
      <div className="flex items-center space-x-4 min-w-max">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold pr-3 border-r border-[#1a1a1a]">
          <Activity className="w-3.5 h-3.5 text-[#00D1FF] animate-pulse" />
          <span>Injective Live Stream</span>
        </div>

        {markets.map((market) => {
          const isSelected = selectedMarket.marketId === market.marketId;
          const isPositive = market.change24h >= 0;

          return (
            <button
              key={market.marketId}
              onClick={() => onSelectMarket(market)}
              className={`flex items-center space-x-3 px-3 py-1.5 rounded-xs border text-xs transition-all ${
                isSelected
                  ? 'bg-[#141414] border-[#00D1FF] text-white shadow-sm shadow-[#00D1FF]/10'
                  : 'bg-[#080808] border-[#1e1e1e] text-gray-400 hover:bg-[#111111] hover:border-[#333333]'
              }`}
            >
              <div className="flex flex-col text-left">
                <span className="font-bold text-white flex items-center space-x-1">
                  <span>{market.ticker}</span>
                  {market.isDerivative && (
                    <span className="px-1 py-0.2 text-[8px] font-mono uppercase bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
                      PERP
                    </span>
                  )}
                </span>
                <span className="text-[10px] text-gray-500 font-mono">
                  Vol ${(market.volume24h / 1e6).toFixed(1)}M
                </span>
              </div>

              <div className="flex flex-col text-right">
                <span className="font-mono font-bold text-gray-100">
                  ${market.price > 1000 ? market.price.toLocaleString() : market.price.toFixed(2)}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold flex items-center justify-end space-x-0.5 ${
                    isPositive ? 'text-green-400' : 'text-orange-400'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>{isPositive ? '+' : ''}{market.change24h}%</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
