import React, { useState, useEffect } from 'react';
import { MarketItem, OrderbookData } from '../../types/injective';
import { generateOrderbook } from '../../data/mockInjectiveData';
import { Layers, ArrowUpDown, ShieldAlert } from 'lucide-react';

interface OrderBookProps {
  market: MarketItem;
  onSelectPrice: (price: number) => void;
}

export const OrderBook: React.FC<OrderBookProps> = ({ market, onSelectPrice }) => {
  const [orderbook, setOrderbook] = useState<OrderbookData>(() => generateOrderbook(market.price));

  useEffect(() => {
    setOrderbook(generateOrderbook(market.price));
    const interval = setInterval(() => {
      // Simulate real-time orderbook ticker updates from Indexer API
      setOrderbook(generateOrderbook(market.price));
    }, 2500);
    return () => clearInterval(interval);
  }, [market]);

  return (
    <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-3 flex flex-col h-[480px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-2.5">
        <div className="flex items-center space-x-2">
          <Layers className="w-3.5 h-3.5 text-[#00D1FF]" />
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Indexer Orderbook Depth</h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 bg-[#00D1FF]/10 text-[#00D1FF] border border-[#00D1FF]/30">
          Spread: {orderbook.spread} ({orderbook.spreadPercent}%)
        </span>
      </div>

      {/* Table Headers */}
      <div className="grid grid-cols-3 text-[10px] font-bold text-gray-500 uppercase tracking-[0.15em] pb-1 px-1 font-mono">
        <span>Price (USDT)</span>
        <span className="text-right">Size ({market.baseToken})</span>
        <span className="text-right">Total (USDT)</span>
      </div>

      {/* Orderbook Content */}
      <div className="flex-1 flex flex-col justify-between overflow-hidden text-xs font-mono font-medium">
        {/* Asks (Sell Orders - Red) */}
        <div className="space-y-0.5 overflow-hidden flex flex-col justify-end">
          {orderbook.asks.slice(0, 7).map((ask, idx) => (
            <div
              key={`ask-${idx}`}
              onClick={() => onSelectPrice(ask.price)}
              className="grid grid-cols-3 py-1 px-1 rounded-xs hover:bg-[#1a1a1a] cursor-pointer relative group transition-colors"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-red-500/10 transition-all"
                style={{ width: `${ask.depthPercent}%` }}
              />
              <span className="text-red-400 relative z-10 font-bold">{ask.price.toFixed(2)}</span>
              <span className="text-gray-300 text-right relative z-10">{ask.quantity}</span>
              <span className="text-gray-500 text-right relative z-10">{ask.total.toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* Current Mid Market Price Indicator */}
        <div className="py-2 my-1 px-2 bg-[#050505] border-y border-[#1a1a1a] flex items-center justify-between text-xs font-bold font-mono">
          <div className="flex items-center space-x-2">
            <span className="text-white text-sm font-extrabold">${orderbook.lastPrice.toFixed(2)}</span>
            <span className="text-[10px] text-green-400">Index Rate</span>
          </div>
          <span className="text-[10px] text-gray-500 flex items-center gap-1">
            <ArrowUpDown className="w-3 h-3 text-[#00D1FF]" />
            gRPC
          </span>
        </div>

        {/* Bids (Buy Orders - Green) */}
        <div className="space-y-0.5 overflow-hidden">
          {orderbook.bids.slice(0, 7).map((bid, idx) => (
            <div
              key={`bid-${idx}`}
              onClick={() => onSelectPrice(bid.price)}
              className="grid grid-cols-3 py-1 px-1 rounded-xs hover:bg-[#1a1a1a] cursor-pointer relative group transition-colors"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-green-500/10 transition-all"
                style={{ width: `${bid.depthPercent}%` }}
              />
              <span className="text-green-400 relative z-10 font-bold">{bid.price.toFixed(2)}</span>
              <span className="text-gray-300 text-right relative z-10">{bid.quantity}</span>
              <span className="text-gray-500 text-right relative z-10">{bid.total.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="text-[10px] text-gray-500 text-center border-t border-[#1a1a1a] pt-2 font-mono uppercase tracking-wider">
        Click price row to populate form
      </div>
    </div>
  );
};
