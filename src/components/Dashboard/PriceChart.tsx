import React, { useState } from 'react';
import { MarketItem } from '../../types/injective';
import { BarChart2, Clock, Maximize2, RefreshCw } from 'lucide-react';

interface PriceChartProps {
  market: MarketItem;
}

export const PriceChart: React.FC<PriceChartProps> = ({ market }) => {
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '1h' | '1d'>('1h');
  const [chartType, setChartType] = useState<'candles' | 'line'>('candles');

  // Generate synthetic candles for SVG rendering
  const basePrice = market.price;
  const numCandles = 24;
  const candleWidth = 20;
  const gap = 12;
  const chartHeight = 220;

  const candles = Array.from({ length: numCandles }, (_, i) => {
    const variance = (Math.sin(i * 0.5) + (Math.random() - 0.48)) * (basePrice * 0.025);
    const open = basePrice + variance;
    const close = open + (Math.random() - 0.47) * (basePrice * 0.02);
    const high = Math.max(open, close) + Math.random() * (basePrice * 0.008);
    const low = Math.min(open, close) - Math.random() * (basePrice * 0.008);
    const isBull = close >= open;
    const volume = Math.random() * 80 + 20;

    return { i, open, close, high, low, isBull, volume };
  });

  const prices = candles.flatMap(c => [c.high, c.low]);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  const getY = (price: number) => {
    return chartHeight - ((price - minPrice) / priceRange) * (chartHeight - 40) - 20;
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-4 flex flex-col justify-between">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-white tracking-tight">{market.ticker}</h2>
            <span className="text-xl font-extrabold text-[#00D1FF] font-mono">
              ${market.price > 1000 ? market.price.toLocaleString() : market.price.toFixed(2)}
            </span>
          </div>
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 border ${market.change24h >= 0 ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-orange-500/10 text-orange-400 border-orange-500/30'}`}>
            {market.change24h >= 0 ? '+' : ''}{market.change24h}%
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Timeframe buttons */}
          <div className="flex items-center bg-[#050505] p-1 border border-[#222222] text-xs font-mono">
            {(['1m', '5m', '1h', '1d'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 font-bold uppercase transition-colors ${
                  timeframe === tf ? 'bg-[#1a1a1a] text-[#00D1FF]' : 'text-gray-500 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            onClick={() => setChartType(chartType === 'candles' ? 'line' : 'candles')}
            className="p-1.5 bg-[#050505] border border-[#222222] text-gray-400 hover:text-white transition-colors text-xs font-mono uppercase flex items-center space-x-1"
          >
            <BarChart2 className="w-3.5 h-3.5 text-[#00D1FF]" />
            <span>{chartType}</span>
          </button>
        </div>
      </div>

      {/* SVG Chart Area */}
      <div className="relative w-full h-[240px] bg-[#050505] p-2 border border-[#1a1a1a] flex items-center justify-center overflow-hidden">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 780 240" preserveAspectRatio="none">
          {/* Grid lines */}
          {[0.2, 0.4, 0.6, 0.8].map((ratio, idx) => (
            <line
              key={idx}
              x1="0"
              y1={chartHeight * ratio}
              x2="780"
              y2={chartHeight * ratio}
              stroke="#1a1a1a"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          ))}

          {/* Render Candles */}
          {chartType === 'candles' &&
            candles.map((c) => {
              const x = c.i * (candleWidth + gap) + 15;
              const yHigh = getY(c.high);
              const yLow = getY(c.low);
              const yOpen = getY(c.open);
              const yClose = getY(c.close);
              const topY = Math.min(yOpen, yClose);
              const height = Math.max(2, Math.abs(yClose - yOpen));
              const color = c.isBull ? '#00E676' : '#FF3366';

              return (
                <g key={c.i} className="transition-all hover:opacity-80 cursor-pointer">
                  {/* High/Low Wick */}
                  <line x1={x + candleWidth / 2} y1={yHigh} x2={x + candleWidth / 2} y2={yLow} stroke={color} strokeWidth="1.5" />
                  {/* Candle Body */}
                  <rect x={x} y={topY} width={candleWidth} height={height} fill={color} rx="1" />
                  {/* Volume Bar at bottom */}
                  <rect
                    x={x}
                    y={220 - c.volume * 0.4}
                    width={candleWidth}
                    height={c.volume * 0.4}
                    fill={color}
                    opacity="0.25"
                    rx="1"
                  />
                </g>
              );
            })}

          {/* Line Chart option */}
          {chartType === 'line' && (
            <path
              d={candles.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.i * (candleWidth + gap) + 25} ${getY(c.close)}`).join(' ')}
              fill="none"
              stroke="#00D1FF"
              strokeWidth="3"
            />
          )}
        </svg>

        {/* Real-time Indicator Overlay */}
        <div className="absolute top-3 right-3 flex items-center space-x-2 bg-[#080808] border border-[#222222] px-2.5 py-1 text-[10px] text-gray-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-ping"></span>
          <span>Indexer K-Line WebSocket Active</span>
        </div>
      </div>

      {/* Chart Footer Stats */}
      <div className="grid grid-cols-4 gap-2 text-xs border-t border-[#1a1a1a] pt-3 text-gray-400">
        <div>
          <span className="block text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">24h High</span>
          <span className="font-mono font-bold text-white">${market.high24h.toLocaleString()}</span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">24h Low</span>
          <span className="font-mono font-bold text-white">${market.low24h.toLocaleString()}</span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">24h Volume</span>
          <span className="font-mono font-bold text-white">${(market.volume24h / 1e6).toFixed(2)}M</span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">Min Tick</span>
          <span className="font-mono font-bold text-[#00D1FF]">{market.minPriceTickSize}</span>
        </div>
      </div>
    </div>
  );
};
