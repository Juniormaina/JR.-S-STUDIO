import { useState } from 'react';
import { encodeAbiParameters, type Address } from 'viem';
import { avaxToWei, coerceArg } from '../../shared/args';
import { txUrl } from '../../shared/chain';
import type { CompiledContract } from '../../shared/types';
import { EXPLORER_URL, errorText, publicClient } from '../lib/chain';
import type { WalletState } from '../lib/wallet';
import { Button, Card, Notice, Spinner, inputClass } from './ui';

export interface Deployed {
  address: Address;
  hash: string;
  compiled: CompiledContract;
  /** ABI-encoded constructor settings (no 0x), needed to verify the source on an explorer. */
  constructorArgs: string;
}

interface Props {
  compiled: CompiledContract;
  wallet: WalletState;
  onDeployed: (d: Deployed) => void;
  onExplain: (text: string) => void;
}

export function DeployPanel({ compiled, wallet, onDeployed, onExplain }: Props) {
  const ctor = compiled.abi.find((i) => i.type === 'constructor');
  const inputs = ctor && 'inputs' in ctor ? ctor.inputs : [];
  const payable = Boolean(ctor && 'stateMutability' in ctor && ctor.stateMutability === 'payable');

  const [vals, setVals] = useState<string[]>(() => inputs.map(() => ''));
  const [valueAvax, setValueAvax] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState<string>();
  const [hash, setHash] = useState<string>();

  const deploy = async () => {
    setError(undefined);
    setHash(undefined);
    try {
      if (!wallet.walletClient) throw new Error('Connect your wallet first (button at the top right).');
      if (!wallet.onFuji) throw new Error('Wrong network: switch your wallet to Avalanche Fuji (chain 43113).');
      const args = inputs.map((inp, i) => coerceArg(inp.type, vals[i] ?? ''));
      const value = payable && valueAvax ? avaxToWei(valueAvax) : undefined;
      const constructorArgs = inputs.length ? encodeAbiParameters(inputs, args).slice(2) : '';
      setBusy('Confirm in your wallet…');
      const h = await wallet.walletClient.deployContract({ abi: compiled.abi, bytecode: compiled.bytecode, args, value } as never);
      setHash(h);
      setBusy('Waiting for the network to confirm…');
      const receipt = await publicClient.waitForTransactionReceipt({ hash: h });
      if (receipt.status !== 'success' || !receipt.contractAddress) throw new Error('execution reverted: the deployment failed');
      onDeployed({ address: receipt.contractAddress, hash: h, compiled, constructorArgs });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy('');
    }
  };

  return (
    <Card title="Deploy to Avalanche Fuji (testnet)">
      <div className="space-y-3">
        {inputs.length > 0 && <p className="text-sm text-gray-400">This contract needs a few settings when it is created:</p>}
        {inputs.map((inp, i) => (
          <label key={i} className="block text-sm text-gray-300">
            {inp.name || `argument ${i + 1}`} <span className="text-xs text-gray-500">({inp.type})</span>
            <input
              className={`${inputClass} mt-1`}
              value={vals[i]}
              onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder={inp.type.endsWith(']') ? '0xAddress1, 0xAddress2' : inp.type === 'string' ? 'Hello Avalanche' : inp.type}
            />
          </label>
        ))}
        {payable && (
          <label className="block text-sm text-gray-300">
            AVAX to send when creating it <span className="text-xs text-gray-500">(test AVAX)</span>
            <input className={`${inputClass} mt-1`} value={valueAvax} onChange={(e) => setValueAvax(e.target.value)} placeholder="0.1" />
          </label>
        )}

        {!wallet.address && <Notice tone="info">Connect your wallet to deploy. Core wallet works best; MetaMask also works.</Notice>}
        {wallet.address && !wallet.onFuji && <Notice tone="warn">Your wallet is on a different network. Use “Switch to Fuji” at the top right.</Notice>}

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={deploy} disabled={Boolean(busy) || !wallet.address || !wallet.onFuji}>
            Deploy to Fuji
          </Button>
          {busy && <Spinner label={busy} />}
          {hash && (
            <a className="text-sm text-[#ff6b6c] hover:underline" href={txUrl(EXPLORER_URL, hash)} target="_blank" rel="noreferrer">
              View transaction ↗
            </a>
          )}
        </div>

        {error && (
          <div className="space-y-2">
            <Notice tone="error">{error.split('\n')[0]}</Notice>
            <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => onExplain(error)}>
              Explain this error →
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
