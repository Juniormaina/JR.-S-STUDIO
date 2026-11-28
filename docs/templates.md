# Templates

Four ready-made contracts live in `contracts/templates/`. They compile and run without any AI key. All are single-file, import-free Solidity ^0.8.20, and are covered by tests in `tests/contracts.test.ts`.

> They are teaching examples. They have not been audited. Do not use them with real money without an independent review.

## Greeter (beginner)
Stores a message anyone can read and change. The "hello world" of contracts.
- Constructor: `initialGreeting (string)`
- Read: `greeting`, `lastUpdater`. Write: `setGreeting(string)`. Emits `GreetingChanged`.

## Attestation Registry (intermediate)
Records fingerprints (hashes) of off-chain records so anyone can later prove a record existed unchanged. **Store hashes only, never personal data.**
- Constructor: none. The deployer becomes the owner and the first operator.
- Owner: `setOperator(address, bool)`, `transferOwnership(address)`.
- Operators: `attest(bytes32 hash, string uri)` records one hash; `anchorRoot(bytes32 root, string uri)` records the Merkle root of a batch. Each hash or root can be recorded once.
- Anyone: `getAttestation(hash)`, `getRoot(root)`, `verifyProof(root, leaf, proof[])`.
- Merkle convention: pairs are hashed in sorted order (the same convention used by common Merkle libraries). `verifyProof` expects the leaf to already be a hash.
- When building batches, hash each record into a leaf using a format that cannot be confused with an inner node (for example, double-hash the record or prefix leaves) to avoid second-preimage tricks.

## Escrow (intermediate)
Holds AVAX for a job.
- Constructor (payable): `worker (address)`, `trustedArbiter (address)`. The deployer is the payer and the AVAX sent at deployment is the amount held.
- `release()`: payer or arbiter sends the money to the worker. `refund()`: worker or arbiter sends it back to the payer.
- One action only; afterwards `state` is `Released` or `Refunded`.
- Limitation: there is no deadline. If the payer never releases and the arbiter is unresponsive, the worker's only option is to refund the payer. Choose an arbiter both sides trust.

## Chama (intermediate)
A rotating savings group (merry-go-round).
- Constructor: `members_ (address[])` in payout order (at least 2, no duplicates, fixed forever), `contributionWei (uint256)` (1 AVAX = 1e18 wei).
- `contribute()` (payable): each member pays exactly the contribution once per round. When everyone has paid, the pot is credited to that round's recipient and the next round starts.
- `withdraw()`: recipients collect their pot (pull payment, so one bad address cannot block the group).
- Views: `members`, `memberCount`, `round`, `paidThisRound`, `currentRecipient`, `pending`, `hasPaid`, `isFinished`.
- Limitations: a member who stops paying stalls the round; there are no penalties, exits or deadlines.

## Adding a template
See [CONTRIBUTING.md](../CONTRIBUTING.md#adding-a-template).
