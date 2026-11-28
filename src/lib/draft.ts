import type { CompileResponse, PlainSummary, WalkthroughStep } from '../../shared/types';

/** A contract the user is looking at: either from a template or written by the AI. */
export interface Draft {
  title: string;
  summary?: string;
  plain?: PlainSummary;
  source: string;
  walkthrough: WalkthroughStep[];
  result: CompileResponse;
  attempts?: number;
  fromAi: boolean;
}
