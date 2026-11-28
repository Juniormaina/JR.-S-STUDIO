import { defineChain } from 'viem';

/** Public Fuji RPC from the Avalanche docs. Override with FUJI_RPC_URL (scripts) or VITE_FUJI_RPC_URL (app). */
export const FUJI_RPC_DEFAULT = 'https://api.avax-test.network/ext/bc/C/rpc';

/** Fuji C-Chain explorer from the Avalanche docs. If its URL layout changes, edit only this line. */
export const FUJI_EXPLORER_DEFAULT = 'https://explorer-test.avax.network/c-chain';

export const fuji = (rpcUrl: string = FUJI_RPC_DEFAULT, explorer: string = FUJI_EXPLORER_DEFAULT) =>
  defineChain({
    id: 43113,
    name: 'Avalanche Fuji C-Chain',
    nativeCurrency: { name: 'Avalanche', symbol: 'AVAX', decimals: 18 },
    rpcUrls: { default: { http: [rpcUrl] } },
    blockExplorers: { default: { name: 'Avalanche Explorer', url: explorer } },
    testnet: true,
  });

export const txUrl = (explorer: string, hash: string) => `${explorer}/tx/${hash}`;
export const addressUrl = (explorer: string, address: string) => `${explorer}/address/${address}`;
