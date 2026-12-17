import { describe, expect, it } from 'vitest';
import solc from 'solc';
import { compileSource } from '../server/compile';
import { getTemplate } from '../server/templates';
import { LESSONS, readinessReport, starterCode, testPlan } from '../src/lib/journey';

const build = (id: string) => {
  const t = getTemplate(id)!;
  return compileSource(t.source, t.info.contractName).compiled!;
};

describe('learning path', () => {
  it('has unique task ids and a valid answer for every quiz', () => {
    const ids = LESSONS.flatMap((l) => l.tasks.map((t) => t.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LESSONS) expect(l.quiz.options[l.quiz.answer]).toBeDefined();
  });

  it('gives verification input that rebuilds the exact deployed bytecode', () => {
    const c = build('escrow');
    const out = JSON.parse(solc.compile(c.verify.standardInput));
    expect(`0x${out.contracts['Contract.sol'][c.contractName].evm.bytecode.object}`).toBe(c.bytecode);
    expect(c.verify.compilerVersion).toMatch(/^v0\.8\.\d+\+commit\.[0-9a-f]+$/);
  });

  it('writes test cases only for actions that change something', () => {
    const plan = testPlan(build('greeter').abi);
    expect(plan.map((p) => p.action)).toEqual(['setGreeting']);
  });

  it('fills the starter code with the address and a read call', () => {
    const code = starterCode({ address: '0x000000000000000000000000000000000000dEaD', abi: build('greeter').abi });
    expect(code).toContain('0x000000000000000000000000000000000000dEaD');
    expect(code).toContain("functionName: 'greeting'");
  });

  it('never reports ready while a step is open', () => {
    expect(readinessReport([], null)).toContain('Not ready');
    const all = LESSONS.flatMap((l) => l.tasks.map((t) => t.id));
    expect(readinessReport(all, null)).toContain('not a security audit');
  });
});
