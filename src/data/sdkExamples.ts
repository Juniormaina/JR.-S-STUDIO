import { SdkPlaygroundExample } from '../types/injective';

export const SDK_PLAYGROUND_EXAMPLES: SdkPlaygroundExample[] = [
  {
    id: "indexer-spot-markets",
    title: "1. Indexer API: Fetch Spot Markets & Orderbook",
    category: "indexer",
    description: "Queries off-chain Injective Indexer gRPC service for real-time spot orderbook depth and market statistics.",
    code: `import { IndexerGrpcSpotApi } from '@injectivelabs/sdk-ts';
import { getNetworkEndpoints, Network } from '@injectivelabs/networks';

async function fetchSpotOrderbook(marketId: string) {
  // 1. Initialize Network Endpoints for Testnet / Mainnet
  const endpoints = getNetworkEndpoints(Network.Testnet);
  const indexerSpotApi = new IndexerGrpcSpotApi(endpoints.indexer);

  // 2. Query Indexer for Spot Orderbook
  console.log(\`[Indexer API] Requesting orderbook for market: \${marketId}\`);
  const orderbook = await indexerSpotApi.fetchOrderbookV2(marketId);

  return {
    marketId,
    buysCount: orderbook.buys.length,
    sellsCount: orderbook.sells.length,
    topBid: orderbook.buys[0]?.price || 'N/A',
    topAsk: orderbook.sells[0]?.price || 'N/A',
  };
}`,
    parameters: {
      marketId: "0xa5038e5c382212269a667201b17b20468923055e2d6b38466e3efb8e21010373",
      network: "Testnet"
    }
  },
  {
    id: "chain-bank-balances",
    title: "2. Chain API: Query On-Chain Cosmos Bank Balances",
    category: "chain",
    description: "Queries Tendermint/Cosmos gRPC node directly for consensus-validated account coin balances and sequence numbers.",
    code: `import { ChainGrpcBankApi, ChainGrpcAuthApi } from '@injectivelabs/sdk-ts';
import { getNetworkEndpoints, Network } from '@injectivelabs/networks';

async function queryOnChainAccountState(injAddress: string) {
  // 1. Initialize Chain gRPC Endpoints
  const endpoints = getNetworkEndpoints(Network.Testnet);
  const chainBankApi = new ChainGrpcBankApi(endpoints.grpc);
  const chainAuthApi = new ChainGrpcAuthApi(endpoints.grpc);

  // 2. Direct On-Chain Queries
  console.log(\`[Chain API] Querying account balance and sequence for: \${injAddress}\`);
  const balances = await chainBankApi.fetchBalances(injAddress);
  const accountInfo = await chainAuthApi.fetchAccount(injAddress);

  return {
    injAddress,
    accountNumber: accountInfo.accountNumber,
    sequence: accountInfo.sequence,
    balancesList: balances.balances.map(b => (\`\${b.amount} \${b.denom}\`))
  };
}`,
    parameters: {
      injAddress: "inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz",
      network: "Testnet"
    }
  },
  {
    id: "msg-spot-limit-order",
    title: "3. Msg Broadcaster: Construct & Sign Spot Limit Order",
    category: "msg",
    description: "Creates MsgCreateSpotLimitOrder message struct with subaccount ID and price/quantity ticks for broadcast.",
    code: `import { 
  MsgCreateSpotLimitOrder, 
  spotPriceToChainPriceToFixed, 
  spotQuantityToChainQuantityToFixed 
} from '@injectivelabs/sdk-ts';

function buildSpotLimitOrderMsg(params: {
  senderInjAddress: string;
  subaccountId: string;
  marketId: string;
  price: number;
  quantity: number;
  orderType: 'BUY' | 'SELL';
}) {
  const { senderInjAddress, subaccountId, marketId, price, quantity, orderType } = params;

  // 1. Calculate Chain Ticks (18 decimals for base INJ)
  const priceToFixed = spotPriceToChainPriceToFixed({
    price,
    baseDecimals: 18,
    quoteDecimals: 6
  });

  const quantityToFixed = spotQuantityToChainQuantityToFixed({
    quantity,
    baseDecimals: 18
  });

  // 2. Instantiate Injective SDK Message
  const msg = MsgCreateSpotLimitOrder.fromJSON({
    subaccountId,
    injectiveAddress: senderInjAddress,
    marketId,
    feeRecipient: senderInjAddress,
    price: priceToFixed,
    quantity: quantityToFixed,
    orderType: orderType === 'BUY' ? 1 : 2, // 1 = BUY, 2 = SELL
  });

  return {
    typeUrl: msg.toDirectSign().type,
    msgJson: msg.toObject()
  };
}`,
    parameters: {
      senderInjAddress: "inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz",
      subaccountId: "0x71c7656ec7ab88b098defb751b7401b5f6d8976f000000000000000000000000",
      marketId: "0xa5038e5c382212269a667201b17b20468923055e2d6b38466e3efb8e21010373",
      price: "24.85",
      quantity: "10.0",
      orderType: "BUY"
    }
  },
  {
    id: "wallet-eip712-strategy",
    title: "4. Wallet Integration: EIP-712 Metamask & Keplr Connector",
    category: "wallet",
    description: "Demonstrates @injectivelabs/wallet-ts setup enabling EVM wallets (MetaMask) to sign Cosmos messages via EIP-712.",
    code: `import { WalletStrategy, Wallet } from '@injectivelabs/wallet-ts';
import { ChainId } from '@injectivelabs/ts-types';

async function connectInjectiveWallet(walletChoice: 'keplr' | 'metamask') {
  // 1. Initialize Wallet Strategy for Injective Testnet
  const walletStrategy = new WalletStrategy({
    chainId: ChainId.Testnet,
    wallet: walletChoice === 'keplr' ? Wallet.Keplr : Wallet.Metamask
  });

  // 2. Get Derivations & Account Info
  const addresses = await walletStrategy.getAddresses();
  const injAddress = addresses[0];

  console.log(\`[Wallet Strategy] Connected \${walletChoice}. Injective Address: \${injAddress}\`);
  
  return {
    walletChoice,
    injAddress,
    ethAddress: walletStrategy.getEthereumAddress()
  };
}`,
    parameters: {
      walletChoice: "metamask"
    }
  },
  {
    id: "cosmwasm-smart-contract",
    title: "5. CosmWasm: Query & Execute Smart Contract on Injective",
    category: "contract",
    description: "Queries custom CosmWasm smart contract state and builds MsgExecuteContract for Injective execution.",
    code: `import { ChainGrpcWasmApi, MsgExecuteContract } from '@injectivelabs/sdk-ts';
import { getNetworkEndpoints, Network } from '@injectivelabs/networks';

async function interactWithCosmWasm(contractAddress: string, queryMsg: object) {
  const endpoints = getNetworkEndpoints(Network.Testnet);
  const wasmApi = new ChainGrpcWasmApi(endpoints.grpc);

  // 1. Query CosmWasm Smart Contract
  console.log(\`[CosmWasm Chain API] Querying contract at \${contractAddress}\`);
  const queryResponse = await wasmApi.fetchSmartContractState(
    contractAddress,
    Buffer.from(JSON.stringify(queryMsg)).toString('base64')
  );

  // 2. Construct Execute Message
  const execMsg = MsgExecuteContract.fromJSON({
    sender: 'inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz',
    contractAddress,
    msg: { swap: { offer_amount: "1000000" } },
    funds: []
  });

  return {
    contractAddress,
    state: queryResponse,
    execMsgType: execMsg.toDirectSign().type
  };
}`,
    parameters: {
      contractAddress: "inj14hj2tavq8fpesdwxxcu44rty3hh90vhujrvcmks",
      queryMsg: '{"get_config": {}}'
    }
  }
];
