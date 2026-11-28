import { useCallback, useState } from 'react';
import type { Language } from '../shared/types';
import { useWallet } from './lib/wallet';
import { Build } from './components/Build';
import { Explain } from './components/Explain';
import { Home } from './components/Home';
import { Navbar, type Tab } from './components/Navbar';
import { NextSteps } from './components/NextSteps';

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [explainSeed, setExplainSeed] = useState<string>();
  const wallet = useWallet();

  const goExplain = useCallback((text: string) => {
    setExplainSeed(text);
    setTab('explain');
  }, []);
  const clearSeed = useCallback(() => setExplainSeed(undefined), []);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar tab={tab} setTab={setTab} wallet={wallet} language={language} setLanguage={setLanguage} />
      <main className="flex-1">
        {tab === 'home' && <Home setTab={setTab} />}
        {/* Build stays mounted so a draft and a deployed contract survive switching tabs */}
        <div hidden={tab !== 'build'}>
          <Build wallet={wallet} language={language} onExplain={goExplain} />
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
