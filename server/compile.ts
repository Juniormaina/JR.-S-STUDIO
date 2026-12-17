import solc from 'solc';
import type { Abi } from 'viem';
import type { CompileResponse, Diag } from '../shared/types';

const FILE = 'Contract.sol';

interface SolcError {
  severity: 'error' | 'warning' | 'info';
  message: string;
  formattedMessage?: string;
  sourceLocation?: { start: number };
}

function lineAt(source: string, offset?: number): number | undefined {
  if (offset === undefined || offset < 0) return undefined;
  return source.slice(0, offset).split('\n').length;
}

/** Patterns that deserve a second look. This is a quick heads-up for learners, not a security audit. */
const LINT_RULES: Array<{ test: RegExp; message: string }> = [
  { test: /\bselfdestruct\s*\(/, message: 'Uses selfdestruct: the contract (and the funds in it) can be destroyed.' },
  { test: /\bdelegatecall\b/, message: 'Uses delegatecall: runs outside code with this contract\'s storage. Very easy to get wrong.' },
  { test: /\btx\.origin\b/, message: 'Uses tx.origin for identity: it can be abused by phishing contracts. Use msg.sender instead.' },
  { test: /\bassembly\s*\{/, message: 'Contains inline assembly, which skips Solidity safety checks.' },
  { test: /\.(transfer|send)\s*\(/, message: 'Uses transfer/send, which can fail for contract wallets. Prefer call{value: ...}("") with checks.' },
  { test: /\bblock\.timestamp\b/, message: 'Depends on block.timestamp: validators can nudge it by a few seconds.' },
  { test: /\bblockhash\b|\bblock\.prevrandao\b|\bblock\.difficulty\b/, message: 'Looks like on-chain randomness, which is predictable. Do not use it for anything of value.' },
];

export function lintSource(source: string): Diag[] {
  const out: Diag[] = [];
  const lines = source.split('\n');
  for (const rule of LINT_RULES) {
    const idx = lines.findIndex((l) => rule.test.test(l.replace(/\/\/.*$/, '')));
    if (idx >= 0) out.push({ severity: 'warning', message: rule.message, line: idx + 1 });
  }
  return out;
}

export function compileSource(source: string, preferredName?: string): CompileResponse {
  const input = {
    language: 'Solidity',
    sources: { [FILE]: { content: source } },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      // "paris" avoids newer opcodes so the output also runs on older local test chains.
      evmVersion: 'paris',
      outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
    },
  };

  let output: {
    errors?: SolcError[];
    contracts?: Record<string, Record<string, { abi: Abi; evm: { bytecode: { object: string } } }>>;
  };
  try {
    output = JSON.parse(solc.compile(JSON.stringify(input)));
  } catch (e) {
    return {
      ok: false,
      errors: [{ severity: 'error', message: `The compiler crashed: ${(e as Error).message}` }],
      warnings: [],
      lint: [],
    };
  }

  const errors: Diag[] = [];
  const warnings: Diag[] = [];
  for (const e of output.errors ?? []) {
    if (e.severity === 'info') continue;
    const diag: Diag = {
      severity: e.severity,
      message: (e.formattedMessage ?? e.message).split('\n')[0].replace(/^(Error|Warning|\w+Error)[^:]*:\s*/, '') || e.message,
      line: lineAt(source, e.sourceLocation?.start),
    };
    (e.severity === 'error' ? errors : warnings).push(diag);
  }

  const lint = lintSource(source);
  if (errors.length) return { ok: false, errors, warnings, lint };

  const built = Object.entries(output.contracts?.[FILE] ?? {}).filter(([, c]) => c.evm.bytecode.object.length > 0);
  if (built.length === 0) {
    return {
      ok: false,
      errors: [{ severity: 'error', message: 'No deployable contract found. Interfaces and abstract contracts cannot be deployed.' }],
      warnings,
      lint,
    };
  }

  const chosen = built.find(([name]) => name === preferredName) ?? built[built.length - 1];
  return {
    ok: true,
    compiled: {
      contractName: chosen[0],
      abi: chosen[1].abi,
      bytecode: `0x${chosen[1].evm.bytecode.object}`,
      verify: {
        standardInput: JSON.stringify(input, null, 2),
        // solc-js reports "0.8.x+commit.abc.Emscripten.clang"; explorers expect "v0.8.x+commit.abc".
        compilerVersion: `v${solc.version().replace(/\.Emscripten.*$/, '')}`,
      },
    },
    errors: [],
    warnings,
    lint,
  };
}

export const solcVersion = (): string => solc.version();
