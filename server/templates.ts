import fs from 'node:fs';
import path from 'node:path';
import type { TemplateInfo } from '../shared/types';

export const TEMPLATES: TemplateInfo[] = [
  {
    id: 'greeter',
    title: 'Greeter',
    description: 'Store a message on-chain and change it later. The "hello world" of smart contracts.',
    level: 'beginner',
    useCase: 'Learn the basics: deploy, read, write, pay gas.',
    contractName: 'Greeter',
  },
  {
    id: 'attestation-registry',
    title: 'Attestation Registry',
    description: 'Record fingerprints of off-chain records (single hashes or whole batches) so anyone can verify them later.',
    level: 'intermediate',
    useCase: 'Verified collections, certificates, supply-chain or impact records.',
    contractName: 'AttestationRegistry',
  },
  {
    id: 'escrow',
    title: 'Escrow',
    description: 'Hold AVAX for a job and release it to the worker when the work is done, with an arbiter for disputes.',
    level: 'intermediate',
    useCase: 'Freelance jobs, deposits, small trades between people who do not know each other.',
    contractName: 'Escrow',
  },
  {
    id: 'chama',
    title: 'Chama (rotating savings)',
    description: 'A merry-go-round savings group: everyone pays each round and one member receives the whole pot.',
    level: 'intermediate',
    useCase: 'Community savings groups and SACCO-style pooling.',
    contractName: 'Chama',
  },
];

const FILES: Record<string, string> = {
  greeter: 'Greeter.sol',
  'attestation-registry': 'AttestationRegistry.sol',
  escrow: 'Escrow.sol',
  chama: 'Chama.sol',
};

const DIR = path.join(process.cwd(), 'contracts', 'templates');

export function getTemplate(id: string): { info: TemplateInfo; source: string } | null {
  const info = TEMPLATES.find((t) => t.id === id);
  const file = FILES[id];
  if (!info || !file) return null;
  return { info, source: fs.readFileSync(path.join(DIR, file), 'utf8') };
}
