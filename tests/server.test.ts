import { describe, expect, it } from 'vitest';
import { compileSource, lintSource } from '../server/compile';
import { TEMPLATES, getTemplate } from '../server/templates';
import { avaxToWei, coerceArg } from '../shared/args';
import { explainWithRules } from '../shared/rules';
import { loadPrivateKey, parseCli } from '../scripts/deploy-lib';

describe('compiler', () => {
  it('compiles every template', () => {
    for (const info of TEMPLATES) {
      const r = compileSource(getTemplate(info.id)!.source, info.contractName);
      expect(r.ok, info.id).toBe(true);
      expect(r.compiled?.contractName).toBe(info.contractName);
    }
  });

  it('reports errors with a line number', () => {
    const r = compileSource('pragma solidity ^0.8.20;\ncontract A {\n  function f() public { x = 1; }\n}');
    expect(r.ok).toBe(false);
    expect(r.errors[0].line).toBe(3);
  });

  it('rejects imports instead of fetching anything', () => {
    const r = compileSource('pragma solidity ^0.8.20;\nimport "@openzeppelin/contracts/access/Ownable.sol";\ncontract A {}');
    expect(r.ok).toBe(false);
  });

  it('flags risky patterns', () => {
    const w = lintSource('contract A {\n function k() public { selfdestruct(payable(msg.sender)); }\n function o() public view returns (address) { return tx.origin; }\n}');
    expect(w.map((x) => x.line)).toEqual([2, 3]);
    expect(lintSource('// selfdestruct is bad\ncontract A {}')).toHaveLength(0);
  });
});

describe('argument parsing', () => {
  it('converts basic types', () => {
    expect(coerceArg('uint256', '42')).toBe(42n);
    expect(coerceArg('bool', 'yes')).toBe(true);
    expect(coerceArg('string', ' keep spaces ')).toBe(' keep spaces ');
    expect(coerceArg('address[]', '0x0000000000000000000000000000000000000001, 0x0000000000000000000000000000000000000002')).toHaveLength(2);
    expect(coerceArg('uint256[]', '[1,2,3]')).toEqual([1n, 2n, 3n]);
  });

  it('gives friendly errors', () => {
    expect(() => coerceArg('address', '0x123')).toThrow(/not a valid address/);
    expect(() => coerceArg('uint256', '-1')).toThrow();
    expect(() => coerceArg('uint256', '1.5')).toThrow(/whole number/);
    expect(() => coerceArg('tuple', '{}')).toThrow(/not supported/);
  });

  it('converts AVAX to wei exactly', () => {
    expect(avaxToWei('1')).toBe(10n ** 18n);
    expect(avaxToWei('0.1')).toBe(10n ** 17n);
    expect(avaxToWei('0.000000000000000001')).toBe(1n);
    expect(() => avaxToWei('abc')).toThrow();
    expect(() => avaxToWei('0.0000000000000000001')).toThrow();
  });
});

describe('error explanations', () => {
  it('recognises common errors in both languages', () => {
    expect(explainWithRules('insufficient funds for gas * price + value')?.title).toMatch(/Not enough test AVAX/);
    expect(explainWithRules('User rejected the request.')?.title).toMatch(/cancelled/);
    expect(explainWithRules('execution reverted: NotOperator()')?.title).toMatch(/revert/);
    expect(explainWithRules('insufficient funds', 'sw')?.title).toMatch(/haitoshi/);
    expect(explainWithRules('something else entirely')).toBeNull();
  });
});

describe('deploy script helpers', () => {
  it('parses arguments and options', () => {
    expect(parseCli(['escrow', '0xA', '0xB', '--value', '0.1', '--dry-run'])).toEqual({ target: 'escrow', args: ['0xA', '0xB'], valueAvax: '0.1', dryRun: true });
    expect(() => parseCli([])).toThrow();
    expect(() => parseCli(['x', '--bogus'])).toThrow(/Unknown option/);
  });

  it('refuses missing, placeholder and malformed keys without echoing them', () => {
    expect(() => loadPrivateKey({})).toThrow(/not set/);
    expect(() => loadPrivateKey({ PRIVATE_KEY: '0xYOUR_TESTNET_PRIVATE_KEY' })).toThrow(/not set/);
    expect(() => loadPrivateKey({ PRIVATE_KEY: 'twelve words seed phrase here' })).toThrow(/64 hex/);
    try {
      loadPrivateKey({ PRIVATE_KEY: 'secretsecretsecret' });
    } catch (e) {
      expect((e as Error).message).not.toContain('secretsecret');
    }
    expect(loadPrivateKey({ PRIVATE_KEY: 'a'.repeat(64) })).toBe(`0x${'a'.repeat(64)}`);
  });
});
