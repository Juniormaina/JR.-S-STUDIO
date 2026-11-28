import { afterAll, describe, expect, it } from 'vitest';
import { keccak256, encodePacked, toHex } from 'viem';
import { setup } from './helpers';

const env = setup();
afterAll(async () => {
  await env.provider.disconnect();
});

const [owner, alice, bob, carol] = env.accounts.map((a) => a.address);

describe('Greeter', () => {
  it('stores and updates a greeting', async () => {
    const c = await env.deploy('greeter', 0, ['Hello']);
    expect(await env.read(c.address, c.abi, 'greeting')).toBe('Hello');
    await env.write(1, c.address, c.abi, 'setGreeting', ['Habari']);
    expect(await env.read(c.address, c.abi, 'greeting')).toBe('Habari');
    expect(await env.read(c.address, c.abi, 'lastUpdater')).toBe(alice);
  });
});

describe('AttestationRegistry', () => {
  const h = keccak256(toHex('record-1'));

  it('only operators can attest, and a hash can only be recorded once', async () => {
    const c = await env.deploy('attestation-registry', 0);
    await expect(env.write(1, c.address, c.abi, 'attest', [h, 'ipfs://x'])).rejects.toThrow();
    await env.write(0, c.address, c.abi, 'attest', [h, 'ipfs://x']);
    const [exists, by, , uri] = (await env.read(c.address, c.abi, 'getAttestation', [h])) as [boolean, string, bigint, string];
    expect(exists).toBe(true);
    expect(by).toBe(owner);
    expect(uri).toBe('ipfs://x');
    await expect(env.write(0, c.address, c.abi, 'attest', [h, ''])).rejects.toThrow();
  });

  it('owner can add an operator', async () => {
    const c = await env.deploy('attestation-registry', 0);
    await env.write(0, c.address, c.abi, 'setOperator', [alice, true]);
    await env.write(1, c.address, c.abi, 'attest', [keccak256(toHex('r2')), '']);
    await expect(env.write(1, c.address, c.abi, 'setOperator', [bob, true])).rejects.toThrow();
  });

  it('verifies a Merkle proof against an anchored root', async () => {
    const c = await env.deploy('attestation-registry', 0);
    const pair = (a: `0x${string}`, b: `0x${string}`) => (a < b ? keccak256(encodePacked(['bytes32', 'bytes32'], [a, b])) : keccak256(encodePacked(['bytes32', 'bytes32'], [b, a])));
    const [l1, l2, l3, l4] = ['a', 'b', 'c', 'd'].map((s) => keccak256(toHex(s)));
    const n12 = pair(l1, l2);
    const n34 = pair(l3, l4);
    const root = pair(n12, n34);

    expect(await env.read(c.address, c.abi, 'verifyProof', [root, l1, [l2, n34]])).toBe(false); // not anchored yet
    await env.write(0, c.address, c.abi, 'anchorRoot', [root, 'batch-1']);
    expect(await env.read(c.address, c.abi, 'verifyProof', [root, l1, [l2, n34]])).toBe(true);
    expect(await env.read(c.address, c.abi, 'verifyProof', [root, l3, [l4, n12]])).toBe(true);
    expect(await env.read(c.address, c.abi, 'verifyProof', [root, l1, [l3, n34]])).toBe(false); // wrong proof
  });
});

describe('Escrow', () => {
  it('releases to the worker', async () => {
    const c = await env.deploy('escrow', 0, [alice, carol], 10n ** 18n);
    expect(await env.publicClient.getBalance({ address: c.address })).toBe(10n ** 18n);
    await expect(env.write(2, c.address, c.abi, 'release')).rejects.toThrow(); // bob is a stranger
    const before = await env.publicClient.getBalance({ address: alice });
    await env.write(0, c.address, c.abi, 'release');
    expect((await env.publicClient.getBalance({ address: alice })) - before).toBe(10n ** 18n);
    await expect(env.write(0, c.address, c.abi, 'release')).rejects.toThrow(); // already released
  });

  it('lets the arbiter refund the payer', async () => {
    const c = await env.deploy('escrow', 0, [alice, carol], 5n * 10n ** 17n);
    await expect(env.write(0, c.address, c.abi, 'refund')).rejects.toThrow(); // payer cannot refund themselves
    await env.write(3, c.address, c.abi, 'refund');
    expect(await env.publicClient.getBalance({ address: c.address })).toBe(0n);
  });

  it('refuses to deploy without funds', async () => {
    await expect(env.deploy('escrow', 0, [alice, carol])).rejects.toThrow();
  });
});

describe('Chama', () => {
  const amount = 10n ** 17n;

  it('pays the pot to each member in turn', async () => {
    const c = await env.deploy('chama', 0, [[owner, alice, bob], amount]);
    expect(await env.read(c.address, c.abi, 'currentRecipient')).toBe(owner);

    await env.write(0, c.address, c.abi, 'contribute', [], amount);
    await expect(env.write(0, c.address, c.abi, 'contribute', [], amount)).rejects.toThrow(); // double pay
    await expect(env.write(1, c.address, c.abi, 'contribute', [], amount - 1n)).rejects.toThrow(); // wrong amount
    await expect(env.write(3, c.address, c.abi, 'contribute', [], amount)).rejects.toThrow(); // not a member
    await env.write(1, c.address, c.abi, 'contribute', [], amount);
    await env.write(2, c.address, c.abi, 'contribute', [], amount);

    expect(await env.read(c.address, c.abi, 'round')).toBe(1n);
    expect(await env.read(c.address, c.abi, 'pending', [owner])).toBe(3n * amount);
    expect(await env.read(c.address, c.abi, 'currentRecipient')).toBe(alice);

    const before = await env.publicClient.getBalance({ address: owner });
    const receipt = await env.write(0, c.address, c.abi, 'withdraw');
    const gas = receipt.gasUsed * receipt.effectiveGasPrice;
    expect((await env.publicClient.getBalance({ address: owner })) - before + gas).toBe(3n * amount);
    await expect(env.write(0, c.address, c.abi, 'withdraw')).rejects.toThrow(); // nothing left
  });

  it('rejects bad setups', async () => {
    await expect(env.deploy('chama', 0, [[owner], amount])).rejects.toThrow(); // needs 2+ members
    await expect(env.deploy('chama', 0, [[owner, owner], amount])).rejects.toThrow(); // duplicate
    await expect(env.deploy('chama', 0, [[owner, alice], 0n])).rejects.toThrow(); // zero amount
  });
});
