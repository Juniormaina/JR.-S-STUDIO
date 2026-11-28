import { createPublicClient, http } from 'viem';
import { FUJI_EXPLORER_DEFAULT, FUJI_RPC_DEFAULT, fuji } from '../../shared/chain';

export const RPC_URL: string = import.meta.env.VITE_FUJI_RPC_URL || FUJI_RPC_DEFAULT;
export const EXPLORER_URL: string = import.meta.env.VITE_FUJI_EXPLORER_URL || FUJI_EXPLORER_DEFAULT;
export const FUJI_CHAIN_ID = 43113;

export const fujiChain = fuji(RPC_URL, EXPLORER_URL);
export const publicClient = createPublicClient({ chain: fujiChain, transport: http(RPC_URL) });

/** Turns anything thrown by the wallet or RPC into a string the error explainer understands. */
export function errorText(e: unknown): string {
  if (e && typeof e === 'object') {
    const o = e as { shortMessage?: string; message?: string; details?: string; cause?: { message?: string } };
    return [o.shortMessage, o.details, o.cause?.message, o.message].filter(Boolean).join('\n') || String(e);
  }
  return String(e);
}
