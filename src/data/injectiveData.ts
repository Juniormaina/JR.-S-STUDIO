import { MarketItem, OrderbookData, ValidatorDelegation, OpenPosition } from '../types/injective';

export const INITIAL_MARKETS: MarketItem[] = [
  {
    marketId: "0xa5038e5c382212269a667201b17b20468923055e2d6b38466e3efb8e21010373",
    ticker: "INJ/USDT",
    baseToken: "INJ",
    quoteToken: "USDT",
    price: 24.85,
    change24h: 4.25,
    volume24h: 42850900,
    high24h: 25.60,
    low24h: 23.40,
    minQuantityTickSize: "1000000000000000",
    minPriceTickSize: "1000",
    isDerivative: false
  },
  {
    marketId: "0x4ca0f92fc3778088d6be737350d3108e90792823d29a00882e339d332d96c9c8",
    ticker: "BTC/USDT PERP",
    baseToken: "BTC",
    quoteToken: "USDT",
    price: 68420.00,
    change24h: 1.52,
    volume24h: 184500900,
    high24h: 69100.00,
    low24h: 67200.00,
    minQuantityTickSize: "10000",
    minPriceTickSize: "100000",
    fundingRate: "0.00012",
    isDerivative: true
  },
  {
    marketId: "0x1737751c911fa48a042898953f40f09ec54316688f9a2638848d79313ea79b30",
    ticker: "ETH/USDT PERP",
    baseToken: "ETH",
    quoteToken: "USDT",
    price: 2840.50,
    change24h: 2.14,
    volume24h: 92300400,
    high24h: 2890.00,
    low24h: 2780.00,
    minQuantityTickSize: "100000",
    minPriceTickSize: "10000",
    fundingRate: "0.00008",
    isDerivative: true
  },
  {
    marketId: "0x0000000000000000000000000000000000000000000000000000000000000001",
    ticker: "ATOM/USDT",
    baseToken: "ATOM",
    quoteToken: "USDT",
    price: 7.12,
    change24h: -0.85,
    volume24h: 12400000,
    high24h: 7.35,
    low24h: 7.02,
    minQuantityTickSize: "1000000000000000",
    minPriceTickSize: "1000",
    isDerivative: false
  }
];

export function generateOrderbook(basePrice: number): OrderbookData {
  const isPerp = basePrice > 1000;
  const priceStep = isPerp ? 2.5 : 0.05;
  
  const asks = Array.from({ length: 8 }, (_, i) => {
    const price = Number((basePrice + (8 - i) * priceStep).toFixed(2));
    const quantity = Number((Math.random() * (isPerp ? 2.5 : 250) + 10).toFixed(2));
    return {
      price,
      quantity,
      total: Number((price * quantity).toFixed(2)),
      depthPercent: Math.min(100, Math.floor((quantity / (isPerp ? 15 : 1200)) * 100))
    };
  });

  const bids = Array.from({ length: 8 }, (_, i) => {
    const price = Number((basePrice - (i + 1) * priceStep).toFixed(2));
    const quantity = Number((Math.random() * (isPerp ? 2.5 : 250) + 10).toFixed(2));
    return {
      price,
      quantity,
      total: Number((price * quantity).toFixed(2)),
      depthPercent: Math.min(100, Math.floor((quantity / (isPerp ? 15 : 1200)) * 100))
    };
  });

  const spread = Number((asks[asks.length - 1].price - bids[0].price).toFixed(2));
  const spreadPercent = Number(((spread / basePrice) * 100).toFixed(3));

  return {
    bids,
    asks,
    spread,
    spreadPercent,
    lastPrice: basePrice
  };
}

export const VALIDATORS: ValidatorDelegation[] = [
  {
    validatorName: "Injective Foundation Validator 1",
    validatorAddress: "injvaloper13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz",
    delegatedInj: 75.0,
    unclaimedRewardsInj: 2.148,
    commission: "5.0%",
    status: "Active (Bonded)"
  },
  {
    validatorName: "Cosmostation Validator",
    validatorAddress: "injvaloper1k79qvw6qmyzvx6g5v2x24q9a3l45s95zqup88",
    delegatedInj: 50.0,
    unclaimedRewardsInj: 1.420,
    commission: "3.5%",
    status: "Active (Bonded)"
  },
  {
    validatorName: "Everstake Injective Node",
    validatorAddress: "injvaloper1f99qvw6qmyzvx6g5v2x24q9a3l45s95zqup99",
    delegatedInj: 0.0,
    unclaimedRewardsInj: 0.0,
    commission: "5.0%",
    status: "Active (Bonded)"
  }
];

export const OPEN_POSITIONS: OpenPosition[] = [
  {
    id: "pos_btc_perp_1",
    ticker: "BTC/USDT PERP",
    marketId: "0x4ca0f92fc3778088d6be737350d3108e90792823d29a00882e339d332d96c9c8",
    type: "LONG",
    entryPrice: 67200.00,
    markPrice: 68420.00,
    size: 0.25,
    margin: 1680.00,
    leverage: 10,
    unrealizedPnl: 305.00,
    unrealizedPnlPercent: 18.15,
    liquidationPrice: 61100.00
  },
  {
    id: "pos_eth_perp_1",
    ticker: "ETH/USDT PERP",
    marketId: "0x1737751c911fa48a042898953f40f09ec54316688f9a2638848d79313ea79b30",
    type: "SHORT",
    entryPrice: 2890.00,
    markPrice: 2840.50,
    size: 2.5,
    margin: 1445.00,
    leverage: 5,
    unrealizedPnl: 123.75,
    unrealizedPnlPercent: 8.56,
    liquidationPrice: 3410.00
  }
];

export const INITIAL_TX_LOGS = [
  {
    id: "tx_01",
    timestamp: "2026-08-09T09:15:22.000Z",
    txHash: "0x8f411b02a945d8122c019d55ab19041284a77e112d84a1e902b489a2021ef189",
    type: "MsgSend" as const,
    asset: "INJ",
    amount: 10.0,
    priceUsd: 24.85,
    feeInj: 0.00012,
    counterpartyOrMarket: "inj1k79qvw6qmyzvx6g5v2x24q9a3l45s95zqup88",
    status: "SUCCESS" as const,
    taxCategory: "Transfer Out" as const
  },
  {
    id: "tx_02",
    timestamp: "2026-08-08T18:40:10.000Z",
    txHash: "0x2d19481a5e900a218f4319802492f10283d71029412958210941920d0e1b2f42",
    type: "Spot Order" as const,
    asset: "INJ/USDT",
    amount: 15.0,
    priceUsd: 24.50,
    feeInj: 0.00025,
    counterpartyOrMarket: "Spot Market 0xa503...0373",
    status: "SUCCESS" as const,
    taxCategory: "Trade Buy" as const
  },
  {
    id: "tx_03",
    timestamp: "2026-08-07T12:00:00.000Z",
    txHash: "0x3e1029471ab20947192804918231029481928301928301928301928301928301",
    type: "Faucet Claim" as const,
    asset: "INJ",
    amount: 10.0,
    priceUsd: 24.20,
    feeInj: 0.00000,
    counterpartyOrMarket: "Injective Testnet Faucet",
    status: "SUCCESS" as const,
    taxCategory: "Faucet/Airdrop" as const
  },
  {
    id: "tx_04",
    timestamp: "2026-08-05T15:22:45.000Z",
    txHash: "0x4491029481029384019283019283019283019283019283019283019283019283",
    type: "Staking Reward Claim" as const,
    asset: "INJ",
    amount: 3.568,
    priceUsd: 23.90,
    feeInj: 0.00015,
    counterpartyOrMarket: "Injective Foundation Validator 1",
    status: "SUCCESS" as const,
    taxCategory: "Staking Income" as const
  }
];

