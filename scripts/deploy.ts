import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createPublicClient, createWalletClient, formatEther, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { compileSource } from '../server/compile';
import { getTemplate } from '../server/templates';
import { addressUrl, fuji, FUJI_EXPLORER_DEFAULT, FUJI_RPC_DEFAULT, txUrl } from '../shared/chain';
import { avaxToWei, coerceArg } from '../shared/args';
import { explainWithRules } from '../shared/rules';
import { loadPrivateKey, parseCli } from './deploy-lib';

// Usage:
//   npm run deploy -- greeter "Hello Avalanche"
//   npm run deploy -- escrow 0xWORKER 0xARBITER --value 0.1
//   npm run deploy -- chama '["0xA...","0xB..."]' 1000000000000000
//   npm run deploy -- ./MyContract.sol --dry-run
// Your key is read from .env (PRIVATE_KEY). It stays on your machine and is never printed or saved.

dotenv.config({ quiet: true });

async function main() {
  const opts = parseCli(process.argv.slice(2));
  const key = loadPrivateKey(process.env);
  const account = privateKeyToAccount(key);

  let source: string;
  let preferred: string | undefined;
  if (opts.target.endsWith('.sol')) {
    source = fs.readFileSync(path.resolve(opts.target), 'utf8');
  } else {
    const t = getTemplate(opts.target);
    if (!t) throw new Error(`"${opts.target}" is not a template id or a .sol file`);
    source = t.source;
    preferred = t.info.contractName;
  }

  const result = compileSource(source, preferred);
  if (!result.ok || !result.compiled) {
    throw new Error(`Compile failed:\n${result.errors.map((e) => `  ${e.line ? `line ${e.line}: ` : ''}${e.message}`).join('\n')}`);
  }
  for (const w of result.lint) console.log(`heads-up${w.line ? ` (line ${w.line})` : ''}: ${w.message}`);

  const { contractName, abi, bytecode } = result.compiled;
  const ctor = abi.find((i) => i.type === 'constructor');
  const inputs = ctor && 'inputs' in ctor ? ctor.inputs : [];
  if (opts.args.length !== inputs.length) {
    throw new Error(`${contractName} needs ${inputs.length} constructor argument(s)${inputs.length ? ` (${inputs.map((i) => `${i.name || '?'}: ${i.type}`).join(', ')})` : ''} but got ${opts.args.length}`);
  }
  const args = inputs.map((input, i) => coerceArg(input.type, opts.args[i]));
  const payable = Boolean(ctor && 'stateMutability' in ctor && ctor.stateMutability === 'payable');
  if (opts.valueAvax && !payable) throw new Error(`${contractName}'s constructor does not accept AVAX, remove --value`);
  const value = opts.valueAvax ? avaxToWei(opts.valueAvax) : undefined;
  if (payable && !value) console.log('note: this constructor can receive AVAX. Add --value 0.1 if it needs funding (Escrow does).');

  const rpc = process.env.FUJI_RPC_URL || FUJI_RPC_DEFAULT;
  const explorer = process.env.FUJI_EXPLORER_URL || FUJI_EXPLORER_DEFAULT;
  const chain = fuji(rpc, explorer);
  const publicClient = createPublicClient({ chain, transport: http(rpc) });
  const walletClient = createWalletClient({ account, chain, transport: http(rpc) });

  const chainId = await publicClient.getChainId();
  if (chainId !== 43113) throw new Error(`RPC reports chain ${chainId}, expected Fuji (43113). Check FUJI_RPC_URL.`);

  const balance = await publicClient.getBalance({ address: account.address });
  console.log(`Deployer: ${account.address}`);
  console.log(`Balance:  ${formatEther(balance)} AVAX (Fuji testnet)`);
  console.log(`Deploying ${contractName}${opts.args.length ? ` with ${opts.args.length} argument(s)` : ''}${value ? ` and ${opts.valueAvax} AVAX` : ''}`);

  if (opts.dryRun) {
    console.log('Dry run: compiled and checked the arguments. Nothing was sent.');
    return;
  }
  if (balance === 0n) {
    throw new Error('This address has 0 test AVAX on Fuji. Get some from the faucet in the Avalanche Builder Console (https://build.avax.network/console), then retry.');
  }

  const hash = await walletClient.deployContract({ abi, bytecode, args, value } as never);
  console.log(`Sent: ${txUrl(explorer, hash)}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success' || !receipt.contractAddress) throw new Error('execution reverted: the deployment transaction failed');

  console.log(`Deployed ${contractName} at ${receipt.contractAddress}`);
  console.log(addressUrl(explorer, receipt.contractAddress));

  const dir = path.resolve('deployments');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'fuji.json');
  const existing: unknown[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  existing.push({ contract: contractName, address: receipt.contractAddress, txHash: hash, deployer: account.address, at: new Date().toISOString() });
  fs.writeFileSync(file, JSON.stringify(existing, null, 2) + '\n');
  console.log('Saved to deployments/fuji.json');
}

main().catch((e: Error) => {
  const message = e.message || String(e);
  console.error(`\nError: ${message.split('\n')[0]}`);
  if (message.includes('\n')) console.error(message.split('\n').slice(1).join('\n'));
  const hint = explainWithRules(message);
  if (hint) console.error(`\n${hint.title}\n${hint.explanation}\n${hint.fix.map((f) => `  - ${f}`).join('\n')}`);
  process.exit(1);
});
