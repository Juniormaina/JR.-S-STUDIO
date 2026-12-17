import { useCallback, useState } from 'react';
import type { Language } from '../shared/types';
import { useWallet } from './lib/wallet';
import { Build } from './components/Build';
import { Explain } from './components/Explain';
import { Home } from './components/Home';
import { Learn } from './components/Learn';
import { PourFill, Ripples } from './components/Effects';
import type { Project } from './lib/journey';
import { useStored } from './lib/storage';
import { Navbar, type Tab } from './components/Navbar';
import { NextSteps } from './components/NextSteps';

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [explainSeed, setExplainSeed] = useState<string>();
  const wallet = useWallet();
  const [project, setProject] = useStored<Project | null>('jrs.project', null);
  const [done, setDone] = useStored<string[]>('jrs.done', []);

  const goExplain = useCallback((text: string) => {
    setExplainSeed(text);
    setTab('explain');
  }, []);
  const clearSeed = useCallback(() => setExplainSeed(undefined), []);

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <Ripples />
      {tab === 'learn' && <PourFill />}
      <Navbar tab={tab} setTab={setTab} wallet={wallet} language={language} setLanguage={setLanguage} />
      <main className="flex-1">
        {tab === 'home' && <Home setTab={setTab} />}
        {tab === 'learn' && <Learn done={done} setDone={setDone} project={project} clearProject={() => setProject(null)} setTab={setTab} />}
        {/* Build stays mounted so a draft and a deployed contract survive switching tabs */}
        <div hidden={tab !== 'build'}>
          <Build wallet={wallet} language={language} onExplain={goExplain} onProject={setProject} onContinue={() => setTab('learn')} />
        </div>
        {tab === 'explain' && <Explain language={language} seed={explainSeed} clearSeed={clearSeed} />}
        {tab === 'next' && <NextSteps />}
      </main>
      <footer className="border-t border-[#242428] py-5 text-center text-xs text-gray-500">
        Jr.&apos;s Studio is an independent community tool, not an official Avalanche product. Testnet only.
      </footer>
    </div>
  );
}
