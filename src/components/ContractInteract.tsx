import { useState } from 'react';
import type { Abi, AbiFunction, Address } from 'viem';
import { avaxToWei, coerceArg } from '../../shared/args';
import { addressUrl, txUrl } from '../../shared/chain';
import { EXPLORER_URL, errorText, publicClient } from '../lib/chain';
import type { WalletState } from '../lib/wallet';
import { Button, Card, Notice, Spinner, inputClass } from './ui';

const show = (v: unknown): string => (typeof v === 'string' ? v : JSON.stringify(v, (_k, x) => (typeof x === 'bigint' ? x.toString() : x), 2));

interface Props {
  address: Address;
  abi: Abi;
  name: string;
  wallet: WalletState;
  onExplain: (text: string) => void;
}

export function ContractInteract({ address, abi, name, wallet, onExplain }: Props) {
  const fns = abi.filter((i): i is AbiFunction => i.type === 'function');
  const reads = fns.filter((f) => f.stateMutability === 'view' || f.stateMutability === 'pure');
  const writes = fns.filter((f) => f.stateMutability !== 'view' && f.stateMutability !== 'pure');

  return (
    <Card title={`Use your ${name}`}>
      <p className="mb-4 text-sm text-gray-400">
        Deployed at{' '}
        <a className="font-mono text-[#ff6b6c] hover:underline" href={addressUrl(EXPLORER_URL, address)} target="_blank" rel="noreferrer">
          {address}
        </a>
        . This page was generated from the contract, so there is no code to write.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-300">Read (free)</h4>
          {reads.length === 0 && <p className="text-sm text-gray-500">No read functions.</p>}
          {reads.map((f, i) => (
            <FunctionCard key={`${f.name}${i}`} fn={f} address={address} abi={abi} wallet={wallet} onExplain={onExplain} />
          ))}
        </div>
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-300">Write (costs a little test AVAX)</h4>
          {writes.length === 0 && <p className="text-sm text-gray-500">No write functions.</p>}
          {writes.map((f, i) => (
            <FunctionCard key={`${f.name}${i}`} fn={f} address={address} abi={abi} wallet={wallet} onExplain={onExplain} />
          ))}
        </div>
      </div>
    </Card>
  );
}

function FunctionCard({ fn, address, abi, wallet, onExplain }: { fn: AbiFunction } & Omit<Props, 'name'>) {
  const isRead = fn.stateMutability === 'view' || fn.stateMutability === 'pure';
  const payable = fn.stateMutability === 'payable';
  const [vals, setVals] = useState<string[]>(() => fn.inputs.map(() => ''));
  const [valueAvax, setValueAvax] = useState('');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState<string>();
  const [hash, setHash] = useState<string>();
  const [error, setError] = useState<string>();

  const run = async () => {
    setError(undefined);
    setResult(undefined);
    setHash(undefined);
    try {
      const args = fn.inputs.map((inp, i) => coerceArg(inp.type, vals[i] ?? ''));
      if (isRead) {
        setBusy('Reading…');
        setResult(show(await publicClient.readContract({ address, abi, functionName: fn.name, args } as never)));
      } else {
        if (!wallet.walletClient) throw new Error('Connect your wallet first (button at the top right).');
        if (!wallet.onFuji) throw new Error('Wrong network: switch your wallet to Avalanche Fuji (chain 43113).');
        const value = payable && valueAvax ? avaxToWei(valueAvax) : undefined;
        setBusy('Confirm in your wallet…');
        const h = await wallet.walletClient.writeContract({ address, abi, functionName: fn.name, args, value } as never);
        setHash(h);
        setBusy('Waiting for the network…');
        const receipt = await publicClient.waitForTransactionReceipt({ hash: h });
        if (receipt.status !== 'success') throw new Error('execution reverted: the transaction was included but failed');
        setResult('Done. The transaction succeeded.');
      }
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="rounded-lg border border-[#242428] bg-[#0d0d0f] p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-sm text-gray-100">{fn.name}</span>
        {payable && <span className="rounded bg-amber-950/60 px-2 py-0.5 text-[10px] uppercase text-amber-300">can receive AVAX</span>}
      </div>
      <div className="space-y-2">
        {fn.inputs.map((inp, i) => (
          <label key={i} className="block text-xs text-gray-500">
            {inp.name || `argument ${i + 1}`} <span className="text-gray-600">({inp.type})</span>
            <input
              className={`${inputClass} mt-1`}
              value={vals[i]}
              onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder={inp.type.endsWith(']') ? 'a, b, c' : inp.type}
            />
          </label>
        ))}
        {payable && (
          <label className="block text-xs text-gray-500">
            AVAX to send with this call
            <input className={`${inputClass} mt-1`} value={valueAvax} onChange={(e) => setValueAvax(e.target.value)} placeholder="0.1" />
          </label>
        )}
        <div className="flex items-center gap-3">
          <Button variant={isRead ? 'secondary' : 'primary'} onClick={run} disabled={Boolean(busy)}>
            {isRead ? 'Read' : 'Send'}
          </Button>
          {busy && <Spinner label={busy} />}
        </div>
      </div>
      {hash && (
        <a className="mt-2 block text-xs text-[#ff6b6c] hover:underline" href={txUrl(EXPLORER_URL, hash)} target="_blank" rel="noreferrer">
          View transaction ↗
        </a>
      )}
      {result !== undefined && <pre className="mt-2 overflow-auto rounded bg-black/40 p-2 text-xs text-emerald-300">{result}</pre>}
      {error && (
        <div className="mt-2 space-y-2">
          <Notice tone="error">{error.split('\n')[0]}</Notice>
          <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => onExplain(error)}>
            Explain this error →
          </Button>
        </div>
      )}
    </div>
  );
}
