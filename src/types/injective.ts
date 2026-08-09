export type InjectiveNetwork = 'mainnet' | 'testnet' | 'devnet' | 'local';

export type WalletType = 'keplr' | 'leap' | 'cosmostation' | 'metamask' | 'privateKey';

export interface ConnectedWallet {
  type: WalletType;
  name: string;
  injAddress: string;
  ethAddress: string;
  subaccountId: string;
  accountNumber: number;
  sequence: number;
  balanceInj: number;
  balanceUsdt: number;
  balanceAtom: number;
  isConnected: boolean;
}

export interface MarketItem {
  marketId: string;
  ticker: string;
  baseToken: string;
  quoteToken: string;
  price: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  minQuantityTickSize: string;
  minPriceTickSize: string;
  fundingRate?: string;
  isDerivative?: boolean;
}

export interface OrderbookEntry {
  price: number;
  quantity: number;
  total: number;
  depthPercent: number;
}

export interface OrderbookData {
  bids: OrderbookEntry[];
  asks: OrderbookEntry[];
  spread: number;
  spreadPercent: number;
  lastPrice: number;
}

export interface ApiBenchmarkResult {
  queryType: string;
  indexerApi: {
    type: string;
    protocol: string;
    endpoint: string;
    latencyMs: number;
    payloadSizeBytes: number;
    cached: boolean;
    features: string[];
  };
  chainApi: {
    type: string;
    protocol: string;
    endpoint: string;
    latencyMs: number;
    payloadSizeBytes: number;
    cached: boolean;
    features: string[];
  };
  recommendation: string;
}

export interface SdkPlaygroundExample {
  id: string;
  title: string;
  category: 'indexer' | 'chain' | 'wallet' | 'contract' | 'msg';
  description: string;
  code: string;
  parameters: Record<string, string>;
}

export interface ValidatorDelegation {
  validatorName: string;
  validatorAddress: string;
  delegatedInj: number;
  unclaimedRewardsInj: number;
  commission: string;
  status: string;
}

export interface OpenPosition {
  id: string;
  ticker: string;
  marketId: string;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  markPrice: number;
  size: number;
  margin: number;
  leverage: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  liquidationPrice: number;
}

export interface TxHistoryItem {
  id: string;
  timestamp: string;
  txHash: string;
  type: 'MsgSend' | 'Spot Order' | 'Faucet Claim' | 'Staking Reward Claim' | 'EIP-712 Auth';
  asset: string;
  amount: number;
  priceUsd?: number;
  feeInj: number;
  counterpartyOrMarket: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  taxCategory: 'Transfer Out' | 'Trade Buy' | 'Trade Sell' | 'Staking Income' | 'Faucet/Airdrop' | 'Non-Taxable Signature';
}

export interface AiGeneratedScaffold {
  title: string;
  description: string;
  files: {
    filename: string;
    language: string;
    content: string;
  }[];
  apiExplanation: {
    indexerApiRole: string;
    chainApiRole: string;
  };
  setupCommands: string;
}

export interface RagSource {
  title: string;
  uri: string;
}

export interface RagQueryResult {
  answer: string;
  sources: RagSource[];
  searchQueries: string[];
  model: string;
  grounded: boolean;
}
