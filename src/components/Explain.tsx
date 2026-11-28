import { useEffect, useState } from 'react';
import type { ExplainResponse, Language } from '../../shared/types';
import { api } from '../lib/api';
import { inspectTransaction } from '../lib/txInspect';
import { Button, Card, Notice, Spinner, inputClass } from './ui';

const looksLikeSeedPhrase = (t: string) => /^\s*([a-z]{3,8}\s+){11,23}[a-z]{3,8}\s*$/.test(t);

interface Props {
  language: Language;
  seed?: string;
  clearSeed: () => void;
}

export function Explain({ language, seed, clearSeed }: Props) {
  const [text, setText] = useState('');
  const [hash, setHash] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<ExplainResponse>();

  useEffect(() => {
    if (seed) {
      setText(seed);
      setResult(undefined);
      clearSeed();
    }
  }, [seed, clearSeed]);

  const explain = async (input = text) => {
    setError(undefined);
    if (looksLikeSeedPhrase(input)) {
      setError('That looks like a wallet recovery phrase. Never paste it anywhere. If you already shared it, move your funds to a new wallet.');
      return;
    }
    setBusy('Thinking…');
    try {
      setResult(await api.explain(input, language));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const lookup = async () => {
    setError(undefined);
    setBusy('Looking up the transaction…');
    try {
      const summary = await inspectTransaction(hash.trim());
      setText(summary);
      await explain(summary);
    } catch (e) {
      setError((e as Error).message);
      setBusy('');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h2 className="text-2xl font-bold">Explain this</h2>
        <p className="mt-1 text-gray-400">Paste an error message, or a Fuji transaction hash, and get a plain explanation and what to do next.</p>
      </div>

      <Card title="A transaction that failed?">
        <div className="flex flex-wrap gap-2">
          <input className={`${inputClass} flex-1`} value={hash} onChange={(e) => setHash(e.target.value)} placeholder="0x… (Fuji transaction hash)" />
          <Button variant="secondary" onClick={lookup} disabled={Boolean(busy) || hash.trim().length < 10}>
            Look up and explain
          </Button>
        </div>
      </Card>

      <Card title="Or paste an error message">
        <textarea className={`${inputClass} min-h-32 font-mono text-xs`} value={text} onChange={(e) => setText(e.target.value)} placeholder="execution reverted: NotOperator()" />
        <div className="mt-3 flex items-center gap-3">
          <Button onClick={() => explain()} disabled={Boolean(busy) || text.trim().length < 3}>
            Explain it
          </Button>
          {busy && <Spinner label={busy} />}
        </div>
        <p className="mt-3 text-xs text-gray-500">Never paste a seed phrase or private key. Transaction hashes and error text are safe.</p>
      </Card>

      {error && <Notice tone="error">{error}</Notice>}

      {result && (
        <Card title={result.title}>
          <p className="text-gray-200">{result.explanation}</p>
          {result.fix.length > 0 && (
            <>
              <h4 className="mt-4 text-sm font-semibold text-gray-300">What to try</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-300">
                {result.fix.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-4 text-xs text-gray-500">{result.source === 'ai' ? 'Explained by AI. Double-check before acting on it.' : 'Built-in explanation (works offline, covers common errors).'}</p>
        </Card>
      )}
    </div>
  );
}
