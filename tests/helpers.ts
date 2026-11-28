import ganache from 'ganache';
import { createPublicClient, createWalletClient, custom, defineChain, type Abi, type Address } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { compileSource } from '../server/compile';
import { getTemplate } from '../server/templates';

const KEYS = [1, 2, 3, 4].map((n) => `0x${n.toString(16).padStart(64, '0')}` as `0x${string}`);

const chain = defineChain({
  id: 31337,
  name: 'local',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: ['http://localhost'] } },
});

export function setup() {
  const provider = ganache.provider({
    logging: { quiet: true },
    chain: { chainId: 31337, hardfork: 'shanghai' },
    miner: { defaultGasPrice: 1_000_000_000 },
    wallet: { accounts: KEYS.map((secretKey) => ({ secretKey, balance: 100n * 10n ** 18n })) },
  });
  const transport = custom(provider as unknown as { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> });
  const publicClient = createPublicClient({ chain, transport });
  const accounts = KEYS.map((k) => privateKeyToAccount(k));
  const walletFor = (i: number) => createWalletClient({ account: accounts[i], chain, transport });

  async function deploy(templateId: string, i: number, args: unknown[] = [], value?: bigint) {
    const t = getTemplate(templateId)!;
    const r = compileSource(t.source, t.info.contractName);
    if (!r.compiled) throw new Error(`compile failed: ${JSON.stringify(r.errors)}`);
    const hash = await walletFor(i).deployContract({
      abi: r.compiled.abi,
      bytecode: r.compiled.bytecode,
      args,
      value,
      type: 'legacy',
      gasPrice: 1_000_000_000n,
    } as never);
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    return { address: receipt.contractAddress as Address, abi: r.compiled.abi as Abi };
  }

  const write = async (i: number, address: Address, abi: Abi, functionName: string, args: unknown[] = [], value?: bigint) => {
    const hash = await walletFor(i).writeContract({ address, abi, functionName, args, value, type: 'legacy', gasPrice: 1_000_000_000n } as never);
    return publicClient.waitForTransactionReceipt({ hash });
  };
  const read = (address: Address, abi: Abi, functionName: string, args: unknown[] = []) =>
    publicClient.readContract({ address, abi, functionName, args } as never);

  return { provider, publicClient, accounts, deploy, write, read };
}
