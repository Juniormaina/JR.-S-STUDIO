# Contributing

## Set up
```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```
Before opening a pull request, run:
```bash
npm run lint     # type-check
npm test         # contract and helper tests
npm run build
```
Open pull requests against `main`.

## Adding a template
1. Add `contracts/templates/YourContract.sol`: single file, no imports, `pragma solidity ^0.8.20;`, plain-English comments above each function, custom errors, events, no `selfdestruct`/`delegatecall`/`tx.origin`/assembly.
2. Register it in `server/templates.ts` (add an entry to both `TEMPLATES` and `FILES`).
3. Add tests to `tests/contracts.test.ts`: the happy path **and** the failure cases (access control, double actions, wrong amounts). Break the contract on purpose once to confirm the tests fail.
4. Document it in `docs/templates.md`, including limitations.
5. Run `npm run compile` to check warnings.

## Adding an error explanation
Add an entry to `RULES` in `shared/rules.ts` with the regex and **both** `en` and `sw` text (explain what happened, then give concrete steps). Order matters: more specific patterns go first. Add a case to `tests/server.test.ts`.

## Conventions
- The server must never handle private keys.
- Keep the app testnet-only unless a mainnet review flow is added.
- Do not copy features that the Avalanche Builder Hub already provides; link to it instead.
- Keep UI wording simple. Assume the reader has never written a contract.
- Kiswahili text should be reviewed by a native speaker before release.
