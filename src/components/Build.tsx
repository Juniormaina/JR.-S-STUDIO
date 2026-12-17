import { useEffect, useState } from 'react';
import type { HealthResponse, Language, TemplateInfo } from '../../shared/types';
import { api } from '../lib/api';
import type { Draft } from '../lib/draft';
import { toProject, type Project } from '../lib/journey';
import type { WalletState } from '../lib/wallet';
import { ContractInteract } from './ContractInteract';
import { DeployPanel, type Deployed } from './DeployPanel';
import { Button, Card, Code, Notice, Spinner, inputClass } from './ui';

const EXAMPLES = [
  'A savings group where 5 friends each put in 1 AVAX every round and one person receives the whole pot',
  'A guest book where anyone can leave a short message and see the last 10 messages',
  'A simple crowdfund: people send AVAX toward a goal, and can get a refund if the deadline passes without reaching it',
];

interface Props {
  wallet: WalletState;
  language: Language;
  onExplain: (text: string) => void;
  onProject: (p: Project) => void;
  onContinue: () => void;
}

export function Build({ wallet, language, onExplain, onProject, onContinue }: Props) {
  const [health, setHealth] = useState<HealthResponse>();
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [mode, setMode] = useState<'describe' | 'template'>('template');
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState<string>();
  const [draft, setDraft] = useState<Draft>();
  const [deployed, setDeployed] = useState<Deployed>();

  useEffect(() => {
    api.health().then((h) => {
      setHealth(h);
      if (h.ai) setMode('describe');
    }).catch((e: Error) => setError(e.message));
    api.templates().then(setTemplates).catch(() => {});
  }, []);

  const handleDeployed = (d: Deployed) => {
    setDeployed(d);
    if (draft) onProject(toProject(d, draft));
  };

  const reset = () => {
    setError(undefined);
    setDeployed(undefined);
    setDraft(undefined);
  };

  const generate = async () => {
    reset();
    setBusy('Writing and checking your contract… this can take up to a minute');
    try {
      const r = await api.generate(prompt, language);
      setDraft({ title: r.title, summary: r.summary, plain: r.plain, source: r.source, walkthrough: r.walkthrough, result: r, attempts: r.attempts, fromAi: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const loadTemplate = async (id: string) => {
    reset();
    setBusy('Loading template…');
    try {
      const r = await api.template(id);
      setDraft({ title: r.template.title, summary: r.template.description, source: r.source, walkthrough: [], result: r, fromAi: false });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h2 className="text-2xl font-bold">Build a smart contract</h2>
        <p className="mt-1 text-gray-400">Describe it in your own words, or start from a template. Nothing here touches real money.</p>
      </div>

      <Notice tone="warn">
        Testnet only. Contracts written by AI are unaudited and can contain mistakes. Read the plain-language summary before you deploy anything.
      </Notice>

      <div className="flex gap-2">
        <Button variant={mode === 'describe' ? 'primary' : 'secondary'} onClick={() => setMode('describe')}>
          Describe it
        </Button>
        <Button variant={mode === 'template' ? 'primary' : 'secondary'} onClick={() => setMode('template')}>
          Start from a template
        </Button>
      </div>

      {mode === 'describe' && (
        <Card>
          {health && !health.ai && (
            <div className="mb-3">
              <Notice tone="info">
                Describe-a-contract needs an AI key. Add <code className="font-mono">GEMINI_API_KEY</code> to your <code className="font-mono">.env</code> file and restart. Templates work without it.
              </Notice>
            </div>
          )}
          <label className="block text-sm text-gray-300">
            What should your contract do?
            <textarea
              className={`${inputClass} mt-2 min-h-28`}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={2000}
              placeholder="Example: a savings group where members take turns receiving the pot…"
            />
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button key={ex} onClick={() => setPrompt(ex)} className="rounded-full border border-[#2c2c31] px-3 py-1 text-left text-xs text-gray-400 hover:border-[#e84142] hover:text-white">
                {ex.length > 58 ? `${ex.slice(0, 58)}…` : ex}
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button onClick={generate} disabled={Boolean(busy) || prompt.trim().length < 10 || !health?.ai}>
              Create my contract
            </Button>
            {busy && <Spinner label={busy} />}
          </div>
        </Card>
      )}

      {mode === 'template' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {templates.map((t) => (
            <button key={t.id} onClick={() => loadTemplate(t.id)} disabled={Boolean(busy)} className="text-left">
              <Card className="h-full transition-colors hover:border-[#e84142]">
                <span className="text-[10px] uppercase tracking-wide text-gray-500">{t.level}</span>
                <h3 className="font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm text-gray-400">{t.description}</p>
                <p className="mt-2 text-xs text-gray-500">{t.useCase}</p>
              </Card>
            </button>
          ))}
          {busy && <Spinner label={busy} />}
        </div>
      )}

      {error && <Notice tone="error">{error}</Notice>}

      {draft && (
        <DraftView draft={draft} wallet={wallet} onExplain={onExplain} deployed={deployed} onDeployed={handleDeployed} onContinue={onContinue} />
      )}
    </div>
  );
}

function DraftView({ draft, wallet, onExplain, deployed, onDeployed, onContinue }: { draft: Draft; wallet: WalletState; onExplain: (t: string) => void; deployed?: Deployed; onDeployed: (d: Deployed) => void; onContinue: () => void }) {
  const [showCode, setShowCode] = useState(false);
  const { result, plain } = draft;

  return (
    <div className="space-y-4">
      <Card title={draft.title}>
        {draft.summary && <p className="text-gray-300">{draft.summary}</p>}
        {draft.attempts && draft.attempts > 1 && (
          <p className="mt-2 text-xs text-gray-500">The first draft had compile errors, so it was automatically corrected ({draft.attempts} attempts).</p>
        )}
      </Card>

      {plain && (plain.whatItDoes.length > 0 || plain.whoIsInControl) && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card title="What it does">
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">{plain.whatItDoes.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </Card>
          <Card title="Who is in control">
            <p className="text-sm text-gray-300">{plain.whoIsInControl}</p>
          </Card>
          <Card title="What can go wrong">
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">{plain.whatCanGoWrong.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </Card>
        </div>
      )}

      {!result.ok && (
        <Card title="This contract does not compile yet">
          <ul className="space-y-1 text-sm text-red-300">
            {result.errors.map((e, i) => (
              <li key={i}>{e.line ? `Line ${e.line}: ` : ''}{e.message}</li>
            ))}
          </ul>
          <Button variant="ghost" className="mt-2 !px-2 text-xs" onClick={() => onExplain(result.errors.map((e) => e.message).join('\n'))}>
            Explain these errors →
          </Button>
        </Card>
      )}

      {result.lint.length > 0 && (
        <Notice tone="warn">
          <p className="font-medium">Worth a second look:</p>
          <ul className="mt-1 list-disc pl-5">{result.lint.map((l, i) => <li key={i}>{l.line ? `Line ${l.line}: ` : ''}{l.message}</li>)}</ul>
        </Notice>
      )}

      <div>
        <Button variant="secondary" onClick={() => setShowCode((s) => !s)}>
          {showCode ? 'Hide the code' : 'Show the code'}
        </Button>
        {showCode && (
          <div className="mt-3 space-y-3">
            <Code source={draft.source} />
            {draft.walkthrough.length > 0 && (
              <Card title="Code walkthrough">
                <ol className="space-y-3 text-sm">
                  {draft.walkthrough.map((s, i) => (
                    <li key={i}>
                      <p className="font-medium text-gray-100">
                        {s.title} {s.lines && <span className="font-mono text-xs text-gray-500">(lines {s.lines})</span>}
                      </p>
                      <p className="text-gray-400">{s.explanation}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            )}
          </div>
        )}
      </div>

      {result.ok && result.compiled && !deployed && <DeployPanel compiled={result.compiled} wallet={wallet} onDeployed={onDeployed} onExplain={onExplain} />}

      {deployed && (
        <Notice tone="ok">
          <p className="font-medium">Deployed. That is the middle of the journey, not the end.</p>
          <p className="mt-1">Next: test it, verify the source, connect an app and check whether it is ready for mainnet.</p>
          <Button className="mt-2" onClick={onContinue}>Continue the learning path →</Button>
        </Notice>
      )}

      {deployed && <ContractInteract address={deployed.address} abi={deployed.compiled.abi} name={deployed.compiled.contractName} wallet={wallet} onExplain={onExplain} />}
    </div>
  );
}
