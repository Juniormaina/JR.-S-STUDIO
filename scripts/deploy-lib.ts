import { isHex } from 'viem';

export interface CliOptions {
  target: string;
  args: string[];
  valueAvax?: string;
  dryRun: boolean;
}

export function parseCli(argv: string[]): CliOptions {
  const positional: string[] = [];
  let valueAvax: string | undefined;
  let dryRun = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') dryRun = true;
    else if (a === '--value') {
      valueAvax = argv[++i];
      if (!valueAvax) throw new Error('--value needs an amount in AVAX, for example --value 0.1');
    } else if (a.startsWith('--')) throw new Error(`Unknown option ${a}`);
    else positional.push(a);
  }
  if (positional.length === 0) throw new Error('Say what to deploy: a template id (greeter, attestation-registry, escrow, chama) or a path to a .sol file');
  return { target: positional[0], args: positional.slice(1), valueAvax, dryRun };
}

const PLACEHOLDERS = ['', '0x', '0xyour_testnet_private_key', 'your_testnet_private_key', '0x0000000000000000000000000000000000000000000000000000000000000000'];

/** Reads and validates the deployer key from the environment. The key is returned, never printed. */
export function loadPrivateKey(env: Record<string, string | undefined>): `0x${string}` {
  const raw = (env.PRIVATE_KEY ?? '').trim().replace(/^["']|["']$/g, '');
  if (PLACEHOLDERS.includes(raw.toLowerCase())) {
    throw new Error('PRIVATE_KEY is not set. Copy .env.example to .env and put a throwaway TESTNET key in it.');
  }
  const key = raw.startsWith('0x') ? raw : `0x${raw}`;
  if (!isHex(key) || key.length !== 66) {
    throw new Error('PRIVATE_KEY must be 64 hex characters (optionally starting with 0x). Do not use a seed phrase.');
  }
  return key as `0x${string}`;
}
