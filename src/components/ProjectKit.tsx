import { useState } from 'react';
import { addressUrl } from '../../shared/chain';
import { EXPLORER_URL } from '../lib/chain';
import { readinessReport, starterCode, testPlan, type Lesson, type Project } from '../lib/journey';
import { Button, Code, Notice } from './ui';

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState(label);
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => setState('Copied'))
      .catch(() => setState('Copy blocked: select the text instead'));
  return (
    <Button variant="secondary" onClick={copy}>
      {state}
    </Button>
  );
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="grid gap-1 sm:grid-cols-[11rem_1fr]">
    <dt className="text-gray-500">{label}</dt>
    <dd className="break-all font-mono text-xs text-gray-200">{value}</dd>
  </div>
);

export function ProjectKit({ kind, project, done }: { kind: NonNullable<Lesson['kit']>; project: Project | null; done: string[] }) {
  if (kind === 'report') {
    const report = readinessReport(done, project);
    return (
      <div className="space-y-2">
        <p className="text-sm text-gray-400">Download a checklist of what is done and what is open, to share with a reviewer.</p>
        <Button variant="secondary" onClick={() => download('mainnet-readiness.md', report)}>
          Download readiness report
        </Button>
      </div>
    );
  }

  if (!project) return <Notice tone="info">Deploy a contract in Build and this lesson will fill in with tools made for it.</Notice>;

  if (kind === 'tests') {
    const plan = testPlan(project.abi);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium text-gray-200">Test plan for your {project.name}</p>
        {plan.length === 0 && <p className="text-sm text-gray-400">This contract has no actions that change anything. Check that each value it shows is right.</p>}
        {plan.map((a) => (
          <div key={a.action}>
            <p className="font-mono text-sm text-[#ff6b6c]">{a.action}</p>
            <ul className="list-disc pl-5 text-sm text-gray-400">
              {a.cases.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'verify') {
    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-400">
          Open your contract on Snowtrace, choose to verify it, pick <strong>Solidity (Standard JSON input)</strong> and use these values.
        </p>
        <dl className="space-y-1 text-sm">
          <Row label="Contract address" value={project.address} />
          <Row label="Compiler version" value={project.verify.compilerVersion} />
          <Row label="Contract name" value={`Contract.sol:${project.name}`} />
          <Row label="Constructor arguments" value={project.constructorArgs || 'none'} />
          <Row label="License" value="The SPDX line at the top of your code (templates use MIT)" />
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => download(`${project.name}-standard-input.json`, project.verify.standardInput)}>
            Download JSON input
          </Button>
          <a className="self-center text-sm text-[#ff6b6c] hover:underline" href={addressUrl('https://testnet.snowtrace.io', project.address)} target="_blank" rel="noreferrer">
            Open on Snowtrace ↗
          </a>
          <a className="self-center text-sm text-[#ff6b6c] hover:underline" href={addressUrl(EXPLORER_URL, project.address)} target="_blank" rel="noreferrer">
            Avalanche Explorer ↗
          </a>
        </div>
      </div>
    );
  }

  const code = starterCode(project);
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">Starter code that reads your contract. The address and ABI are already filled in.</p>
      <Code source={code} />
      <CopyButton text={code} label="Copy code" />
    </div>
  );
}
