import { useCallback, useEffect, useMemo, useState } from 'react';
import { createWalletClient, custom, type Address } from 'viem';
import { EXPLORER_URL, FUJI_CHAIN_ID, RPC_URL, errorText, fujiChain } from './chain';

interface Eip1193 {
  request(args: { method: string; params?: unknown }): Promise<unknown>;
  on?(event: string, handler: (...args: any[]) => void): void;
  removeListener?(event: string, handler: (...args: any[]) => void): void;
}

/** Core wallet injects window.avalanche; other wallets (MetaMask etc.) inject window.ethereum. */
const getProvider = (): Eip1193 | undefined => {
  const w = window as unknown as { avalanche?: Eip1193; ethereum?: Eip1193 };
  return w.avalanche ?? w.ethereum;
};

export function useWallet() {
  const provider = typeof window === 'undefined' ? undefined : getProvider();
  const [address, setAddress] = useState<Address | undefined>();
  const [chainId, setChainId] = useState<number | undefined>();
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!provider) return;
    provider.request({ method: 'eth_accounts' }).then((a) => setAddress((a as Address[])[0])).catch(() => {});
    provider.request({ method: 'eth_chainId' }).then((c) => setChainId(parseInt(c as string, 16))).catch(() => {});
    const onAccounts = (a: Address[]) => setAddress(a[0]);
    const onChain = (c: string) => setChainId(parseInt(c, 16));
    provider.on?.('accountsChanged', onAccounts);
    provider.on?.('chainChanged', onChain);
    return () => {
      provider.removeListener?.('accountsChanged', onAccounts);
      provider.removeListener?.('chainChanged', onChain);
    };
  }, [provider]);

  const connect = useCallback(async () => {
    setError(undefined);
    if (!provider) return setError('No wallet found. Install the Core wallet (or MetaMask) browser extension, then refresh this page.');
    try {
      const a = (await provider.request({ method: 'eth_requestAccounts' })) as Address[];
      setAddress(a[0]);
      setChainId(parseInt((await provider.request({ method: 'eth_chainId' })) as string, 16));
    } catch (e) {
      setError(errorText(e));
    }
  }, [provider]);

  const switchToFuji = useCallback(async () => {
    setError(undefined);
    if (!provider) return;
    const hexId = `0x${FUJI_CHAIN_ID.toString(16)}`;
    try {
      await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hexId }] });
    } catch (e) {
      if ((e as { code?: number }).code === 4902) {
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: hexId,
                chainName: 'Avalanche Fuji C-Chain',
                nativeCurrency: { name: 'Avalanche', symbol: 'AVAX', decimals: 18 },
                rpcUrls: [RPC_URL],
                blockExplorerUrls: [EXPLORER_URL],
              },
            ],
          });
        } catch (e2) {
          setError(errorText(e2));
        }
      } else {
        setError(errorText(e));
      }
    }
  }, [provider]);

  const walletClient = useMemo(
    () => (provider && address ? createWalletClient({ account: address, chain: fujiChain, transport: custom(provider) }) : undefined),
    [provider, address],
  );

  return {
    hasWallet: Boolean(provider),
    address,
    chainId,
    onFuji: chainId === FUJI_CHAIN_ID,
    walletClient,
    connect,
    switchToFuji,
    error,
  };
}

export type WalletState = ReturnType<typeof useWallet>;
