import { isHash } from 'viem';
import { errorText, publicClient } from './chain';

/** Looks up a Fuji transaction and, if it failed, replays it to find out why. Returns text for the explainer. */
export async function inspectTransaction(hash: string): Promise<string> {
  if (!isHash(hash)) throw new Error('A transaction hash starts with 0x and has 66 characters in total.');
  const [tx, receipt] = await Promise.all([
    publicClient.getTransaction({ hash }),
    publicClient.getTransactionReceipt({ hash }).catch(() => undefined),
  ]);
  const lines = [
    `Transaction ${hash} on Avalanche Fuji`,
    `From: ${tx.from}`,
    `To: ${tx.to ?? 'nobody (this created a new contract)'}`,
    `Value: ${tx.value} wei`,
    `Input data: ${tx.input.length > 2 ? `${(tx.input.length - 2) / 2} bytes (a contract call)` : 'none (a plain transfer)'}`,
  ];
  if (!receipt) {
    lines.push('Status: still pending, not yet included in a block.');
    return lines.join('\n');
  }
  lines.push(`Status: ${receipt.status}`, `Gas used: ${receipt.gasUsed} of ${tx.gas} allowed`);
  if (receipt.status === 'reverted') {
    try {
      await publicClient.call({ account: tx.from, to: tx.to ?? undefined, data: tx.input, value: tx.value, blockNumber: receipt.blockNumber - 1n });
      lines.push('Replaying the call did not reproduce the failure (state may have changed).');
    } catch (e) {
      lines.push(`Replay error: ${errorText(e)}`);
    }
  }
  return lines.join('\n');
}
