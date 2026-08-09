import React, { useState } from 'react';
import { MarketItem, ConnectedWallet } from '../../types/injective';
import { ArrowUpRight, ArrowDownRight, Zap, Shield, HelpCircle, CheckCircle2 } from 'lucide-react';

interface TradingFormProps {
  market: MarketItem;
  wallet: ConnectedWallet;
  customPrice: number | null;
  onOrderExecuted: (order: {
    ticker: string;
    type: 'BUY' | 'SELL';
    price: number;
    quantity: number;
    total: number;
  }) => void;
}

export const TradingForm: React.FC<TradingFormProps> = ({
  market,
  wallet,
  customPrice,
  onOrderExecuted
}) => {
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('LIMIT');
  const [price, setPrice] = useState<string>(customPrice ? customPrice.toString() : market.price.toString());
  const [quantity, setQuantity] = useState<string>('10');
  const [leverage, setLeverage] = useState<number>(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txSuccess, setTxSuccess] = useState<string | null>(null);

  React.useEffect(() => {
    if (customPrice) {
      setPrice(customPrice.toString());
    } else {
      setPrice(market.price.toString());
    }
  }, [customPrice, market]);

  const priceNum = parseFloat(price) || market.price;
  const qtyNum = parseFloat(quantity) || 0;
  const totalValue = priceNum * qtyNum;
  const marginRequired = market.isDerivative ? totalValue / leverage : totalValue;
  const estGasFee = 0.00012; // INJ

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qtyNum <= 0) return;

    setIsSubmitting(true);
    setTxSuccess(null);

    try {
      const response = await fetch('/api/injective/simulate-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgType: market.isDerivative ? 'MsgCreateDerivativeMarketOrder' : 'MsgCreateSpotLimitOrder',
          sender: wallet.injAddress,
          params: {
            marketId: market.marketId,
            subaccountId: wallet.subaccountId,
            price: priceNum,
            quantity: qtyNum,
            orderType: orderSide,
            leverage
          }
        })
      });

      const data = await response.json();
      if (data.success) {
        setTxSuccess(`Order broadcasted! TxHash: ${data.txHash.slice(0, 10)}...${data.txHash.slice(-6)}`);
        onOrderExecuted({
          ticker: market.ticker,
          type: orderSide,
          price: priceNum,
          quantity: qtyNum,
          total: totalValue
        });
      }
    } catch {
      setTxSuccess("Simulated execution completed locally.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xs p-4 space-y-4">
      {/* Side Selector (Buy/Long vs Sell/Short) */}
      <div className="grid grid-cols-2 gap-2 bg-[#050505] p-1 border border-[#1a1a1a]">
        <button
          type="button"
          onClick={() => setOrderSide('BUY')}
          className={`py-2 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all ${
            orderSide === 'BUY'
              ? 'bg-green-500 text-black'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
          <span>{market.isDerivative ? 'BUY / LONG' : 'BUY'}</span>
        </button>

        <button
          type="button"
          onClick={() => setOrderSide('SELL')}
          className={`py-2 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all ${
            orderSide === 'SELL'
              ? 'bg-red-500 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <ArrowDownRight className="w-4 h-4" />
          <span>{market.isDerivative ? 'SELL / SHORT' : 'SELL'}</span>
        </button>
      </div>

      {/* Order Type & Subaccount Selector */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-1 bg-[#050505] p-1 border border-[#1a1a1a] font-mono">
          {(['LIMIT', 'MARKET'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setOrderType(type)}
              className={`px-3 py-1 text-[11px] uppercase font-bold transition-colors ${
                orderType === type ? 'bg-[#1a1a1a] text-[#00D1FF]' : 'text-gray-500 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="text-right">
          <span className="block text-[9px] uppercase tracking-widest text-gray-500 font-bold">Subaccount</span>
          <span className="font-mono text-[#00D1FF] text-xs font-bold">Main (Index 0)</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="space-y-3">
        {/* Price Input (if Limit) */}
        {orderType === 'LIMIT' && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-gray-500 font-bold">
              <span>Order Price</span>
              <span>USDT</span>
            </div>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-[#050505] border border-[#222222] rounded-xs px-3 py-2 text-sm text-white font-mono font-bold focus:outline-none focus:border-[#00D1FF]"
              />
            </div>
          </div>
        )}

        {/* Quantity Input */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-gray-500 font-bold">
            <span>Amount</span>
            <span>{market.baseToken}</span>
          </div>
          <input
            type="number"
            step="0.1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full bg-[#050505] border border-[#222222] rounded-xs px-3 py-2 text-sm text-white font-mono font-bold focus:outline-none focus:border-[#00D1FF]"
          />
        </div>

        {/* Leverage Slider (Derivatives) */}
        {market.isDerivative && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Leverage</span>
              <span className="text-[#00D1FF] font-bold font-mono">{leverage}x</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="w-full accent-[#00D1FF] bg-[#050505] h-1.5 rounded-xs cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>1x</span>
              <span>10x</span>
              <span>25x</span>
              <span>50x</span>
            </div>
          </div>
        )}

        {/* Summary Breakdown */}
        <div className="p-3 bg-[#050505] border border-[#1a1a1a] space-y-1.5 text-xs font-mono">
          <div className="flex justify-between text-gray-400">
            <span>Order Total</span>
            <span className="font-bold text-white">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          {market.isDerivative && (
            <div className="flex justify-between text-gray-400">
              <span>Margin Required</span>
              <span className="font-bold text-[#00D1FF]">${marginRequired.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-500">
            <span>Taker Fee (-0.05%)</span>
            <span className="text-gray-300">${(totalValue * 0.0005).toFixed(3)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Est. Gas Fee</span>
            <span className="text-[#00D1FF]">{estGasFee} INJ</span>
          </div>
        </div>

        {/* Submit Order Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-[#00D1FF] text-black font-extrabold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <span className="animate-pulse">Broadcasting Tx...</span>
          ) : (
            <>
              <Zap className="w-4 h-4 fill-current" />
              <span>
                {orderSide} {market.ticker} ({orderType})
              </span>
            </>
          )}
        </button>
      </form>

      {/* Tx Notification Feedback */}
      {txSuccess && (
        <div className="p-2.5 bg-[#080808] border border-green-500/40 text-xs text-green-400 flex items-start space-x-2 font-mono">
          <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
          <span>{txSuccess}</span>
        </div>
      )}
    </div>
  );
};
