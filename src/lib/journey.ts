import type { AbiFunction } from 'viem';
import type { CompiledContract, Diag } from '../../shared/types';
import type { Tab } from '../components/Navbar';

/** The last contract the learner deployed. The later lessons work on this. */
export interface Project {
  name: string;
  address: `0x${string}`;
  hash: string;
  abi: CompiledContract['abi'];
  source: string;
  verify: CompiledContract['verify'];
  constructorArgs: string;
  lint: Diag[];
  fromAi: boolean;
}

export function toProject(
  d: { address: `0x${string}`; hash: string; compiled: CompiledContract; constructorArgs: string },
  draft: { source: string; fromAi: boolean; result: { lint: Diag[] } },
): Project {
  return {
    name: d.compiled.contractName,
    address: d.address,
    hash: d.hash,
    abi: d.compiled.abi,
    verify: d.compiled.verify,
    constructorArgs: d.constructorArgs,
    source: draft.source,
    lint: draft.result.lint,
    fromAi: draft.fromAi,
  };
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  why: string;
  tasks: Array<{ id: string; text: string }>;
  quiz: { question: string; options: string[]; answer: number; because: string };
  tab?: { to: Tab; label: string };
  link?: { href: string; label: string };
  /** Which tool for the learner's own contract appears inside this lesson. */
  kit?: 'tests' | 'verify' | 'app' | 'report';
}

export const LESSONS: Lesson[] = [
  {
    id: 'setup',
    title: 'Set up a safe wallet',
    minutes: 10,
    why: 'Your wallet is your identity on the chain: it signs every action. Start with one that only ever holds test money, so a mistake costs nothing.',
    tasks: [
      { id: 'setup.wallet', text: 'Install Core (or MetaMask) and create a new account just for learning' },
      { id: 'setup.phrase', text: 'Write the recovery phrase on paper. Never type it into a website or chat' },
      { id: 'setup.avax', text: 'Switch to Fuji and get free test AVAX from the faucet' },
    ],
    quiz: {
      question: 'A website asks for your recovery phrase to "verify your wallet". What do you do?',
      options: ['Enter it, it is only a testnet', 'Close the page', 'Enter half of it'],
      answer: 1,
      because: 'Anyone with the phrase controls the wallet on every network, including ones with real money.',
    },
    link: { href: 'https://build.avax.network/console', label: 'Get test AVAX' },
  },
  {
    id: 'build',
    title: 'Write your first contract',
    minutes: 15,
    why: 'A smart contract is a small program that lives on the chain and follows its rules for everyone. Start with a template, then change one thing.',
    tasks: [
      { id: 'build.pick', text: 'Pick a template or describe your idea' },
      { id: 'build.read', text: 'Say in your own words what it does and who is in control' },
    ],
    quiz: {
      question: 'After a contract is deployed, can you edit its code to fix a bug?',
      options: ['Yes, any time', 'No, you deploy a new one', 'Only on weekends'],
      answer: 1,
      because: 'Ordinary contracts cannot be changed. That is why testing comes before mainnet.',
    },
    tab: { to: 'build', label: 'Open Build' },
  },
  {
    id: 'deploy',
    title: 'Deploy to the test network',
    minutes: 10,
    why: 'Deploying puts your contract at a permanent address. Fuji behaves like the real network, but its coins are worthless.',
    tasks: [
      { id: 'deploy.send', text: 'Deploy to Fuji and confirm in your wallet' },
      { id: 'deploy.explorer', text: 'Open the transaction in the explorer and find the contract address' },
    ],
    quiz: {
      question: 'What is gas?',
      options: ['A fee for the work the network does', 'A password', 'The contract address'],
      answer: 0,
      because: 'Every change to the chain costs a fee paid in AVAX. Reading is free.',
    },
    tab: { to: 'build', label: 'Open Build' },
  },
  {
    id: 'test',
    title: 'Try to break it',
    minutes: 30,
    why: 'Working once proves little. Most losses come from cases nobody tried: the wrong person, the wrong amount, the same action twice.',
    tasks: [{ id: 'test.all', text: 'Run every case in your test plan and write down what happened' }],
    quiz: {
      question: 'A stranger calls an owner-only action and it is refused. Is that a pass?',
      options: ['No, the call failed', 'Yes, the rule worked'],
      answer: 1,
      because: 'A good test checks that forbidden things fail, not only that allowed things succeed.',
    },
    tab: { to: 'explain', label: 'Explain an error' },
    kit: 'tests',
  },
  {
    id: 'verify',
    title: 'Verify the source code',
    minutes: 10,
    why: 'The chain stores compiled bytes nobody can read. Verifying publishes your source on the explorer and proves it matches, so people can trust what they use.',
    tasks: [
      { id: 'verify.submit', text: 'Submit the verification files on the explorer' },
      { id: 'verify.check', text: 'Confirm the contract page now shows your code' },
    ],
    quiz: {
      question: 'Does a verified contract mean it is safe?',
      options: ['Yes', 'No, only that the code shown is the code running'],
      answer: 1,
      because: 'Verification is about honesty, not quality. Bugs can be verified too.',
    },
    link: { href: 'https://docs.avax.network/dapps/verify-contract/snowtrace', label: 'Official verification guide' },
    kit: 'verify',
  },
  {
    id: 'app',
    title: 'Connect an app to it',
    minutes: 20,
    why: 'Real users will not use an explorer. An app needs only two things from you: the contract address and its ABI (the list of its actions).',
    tasks: [
      { id: 'app.read', text: 'Read a value from your contract in your own code' },
      { id: 'app.errors', text: 'Decide what users see while waiting, and when a transaction fails' },
    ],
    quiz: {
      question: 'Is it safe to put a private key in your website code?',
      options: ['Yes, if the site is new', 'No, never. The user signs with their own wallet'],
      answer: 1,
      because: 'Anything sent to a browser can be read by anyone.',
    },
    link: { href: 'https://build.avax.network/docs', label: 'Avalanche docs' },
    kit: 'app',
  },
  {
    id: 'secure',
    title: 'Get a second pair of eyes',
    minutes: 45,
    why: 'You cannot reliably spot your own blind spots, and neither can the AI that wrote the code.',
    tasks: [
      { id: 'secure.roles', text: 'List who can move money or change settings, and what happens if that key is lost or stolen' },
      { id: 'secure.tool', text: 'Run a static analyser such as Slither and explain each warning' },
      { id: 'secure.review', text: 'Have an experienced developer or auditor review the exact code you will launch' },
    ],
    quiz: {
      question: 'You change one line after the review. What now?',
      options: ['Launch, it is only one line', 'Test again and have the change reviewed'],
      answer: 1,
      because: 'A review covers the code that was read. New code is unreviewed code.',
    },
  },
  {
    id: 'mainnet',
    title: 'Get ready for mainnet',
    minutes: 30,
    why: 'Mainnet (C-Chain, chain ID 43114) uses real AVAX and mistakes are usually permanent. Decide how you will launch, watch and respond before you do it.',
    tasks: [
      { id: 'mainnet.keys', text: 'Keep owner powers in a hardware wallet or multisig, not your learning account' },
      { id: 'mainnet.config', text: 'Check every address and setting again: Fuji addresses do not carry over' },
      { id: 'mainnet.limit', text: 'Plan a small first launch: few users, small amounts' },
      { id: 'mainnet.watch', text: 'Decide who watches the contract and what alerts them' },
      { id: 'mainnet.incident', text: 'Write down what you will do and tell users if something goes wrong' },
      { id: 'mainnet.legal', text: 'Check what rules apply where your users are, especially if you hold their money' },
    ],
    quiz: {
      question: 'All your Fuji tests pass. Is that enough for real money?',
      options: ['Yes', 'No, review, key safety and a response plan still matter'],
      answer: 1,
      because: 'Tests cover what you thought of. The rest of this lesson covers what you did not.',
    },
    kit: 'report',
  },
];

export const lessonDone = (lesson: Lesson, done: string[]) => lesson.tasks.every((t) => done.includes(t.id));

/** Test cases written from the contract's own list of actions. */
export function testPlan(abi: Project['abi']): Array<{ action: string; cases: string[] }> {
  return abi
    .filter((i): i is AbiFunction => i.type === 'function' && i.stateMutability !== 'view' && i.stateMutability !== 'pure')
    .map((f) => {
      const cases = ['Normal use: the right account with sensible inputs succeeds', 'A different account tries it: should that be allowed?', 'Do it twice in a row: should the second time work?'];
      if (f.stateMutability === 'payable') cases.push('Send 0 AVAX, then more than expected');
      if (f.inputs.some((i) => i.type === 'address')) cases.push('Use the zero address (0x0000000000000000000000000000000000000000)');
      if (f.inputs.some((i) => /int|\[|string|bytes/.test(i.type))) cases.push('Use empty, zero and very large inputs');
      return { action: f.name, cases };
    });
}

export function starterCode(p: Pick<Project, 'address' | 'abi'>): string {
  const read = p.abi.find((i): i is AbiFunction => i.type === 'function' && (i.stateMutability === 'view' || i.stateMutability === 'pure') && i.inputs.length === 0);
  const call = read
    ? `const value = await client.readContract({ address, abi, functionName: '${read.name}' });\nconsole.log('${read.name}:', value);`
    : `const code = await client.getCode({ address });\nconsole.log('Contract found:', Boolean(code));`;
  return `// npm install viem    then save as read.mjs and run: node read.mjs
import { createPublicClient, http } from 'viem';
import { avalancheFuji } from 'viem/chains';

const address = '${p.address}';
const abi = ${JSON.stringify(p.abi, null, 2)};

const client = createPublicClient({ chain: avalancheFuji, transport: http() });
${call}
`;
}

/** An honest list of what is done and what is still open. It never calls a contract safe. */
export function readinessReport(done: string[], project: Project | null): string {
  const open = LESSONS.flatMap((l) => l.tasks).filter((t) => !done.includes(t.id));
  const lines = ['# Mainnet readiness report', ''];
  lines.push(project ? `Contract: ${project.name} on Fuji at ${project.address}` : 'Contract: none deployed from this browser yet');
  if (project?.fromAi) lines.push('Written by AI: it has not been audited.');
  lines.push('', open.length ? `**Not ready: ${open.length} step(s) still open.**` : '**Every step is ticked.** These ticks are your own statements, not a security audit.', '');
  for (const l of LESSONS) {
    lines.push(`## ${l.title}`, ...l.tasks.map((t) => `- [${done.includes(t.id) ? 'x' : ' '}] ${t.text}`), '');
  }
  if (project?.lint.length) lines.push('## Automatic warnings to explain', ...project.lint.map((w) => `- ${w.message}`), '');
  return lines.join('\n');
}
