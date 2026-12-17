import type { Abi } from 'viem';

export type Language = 'en' | 'sw';

export interface Diag {
  severity: 'error' | 'warning';
  message: string;
  line?: number;
}

export interface CompiledContract {
  contractName: string;
  abi: Abi;
  bytecode: `0x${string}`;
  /** What a block explorer needs to verify the source of this exact build. */
  verify: { standardInput: string; compilerVersion: string };
}

export interface CompileResponse {
  ok: boolean;
  compiled?: CompiledContract;
  errors: Diag[];
  warnings: Diag[];
  /** Risky-pattern warnings from our own checks (not a security audit). */
  lint: Diag[];
}

export interface TemplateInfo {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate';
  useCase: string;
  contractName: string;
}

export interface TemplateResponse extends CompileResponse {
  template: TemplateInfo;
  source: string;
}

export interface WalkthroughStep {
  title: string;
  lines?: string;
  explanation: string;
}

/** The no-code view of a contract: what it does in everyday words, before any code is shown. */
export interface PlainSummary {
  whatItDoes: string[];
  whoIsInControl: string;
  whatCanGoWrong: string[];
}

export interface GenerateResponse extends CompileResponse {
  title: string;
  summary: string;
  plain: PlainSummary;
  source: string;
  walkthrough: WalkthroughStep[];
  attempts: number;
}

export interface ExplainResponse {
  title: string;
  explanation: string;
  fix: string[];
  source: 'ai' | 'rules';
}

export interface HealthResponse {
  ok: true;
  ai: boolean;
  solc: string;
}
