import type { Language } from '../../shared/types';
import type { WalletState } from '../lib/wallet';
import { Button, shortAddress } from './ui';

export type Tab = 'home' | 'learn' | 'build' | 'explain' | 'next';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'build', label: 'Build' },
  { id: 'explain', label: 'Explain this' },
  { id: 'next', label: 'Next steps' },
];

interface Props {
  tab: Tab;
  setTab: (t: Tab) => void;
  wallet: WalletState;
  language: Language;
  setLanguage: (l: Language) => void;
}

export function Navbar({ tab, setTab, wallet, language, setLanguage }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-[#242428] bg-[#0b0b0c]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button onClick={() => setTab('home')} className="flex items-center gap-2 text-left">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e84142] text-sm font-bold text-white">J</span>
          <span className="font-semibold">
            Jr.&apos;s Studio <span className="hidden text-xs font-normal text-gray-500 sm:inline">for Avalanche builders</span>
          </span>
        </button>

        <nav className="order-last flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:w-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm ${tab === t.id ? 'bg-[#1c1c1f] text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <select
            aria-label="Language for explanations"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="rounded-lg border border-[#2c2c31] bg-[#0b0b0c] px-2 py-1.5 text-xs text-gray-300"
          >
            <option value="en">Explain in English</option>
            <option value="sw">Eleza kwa Kiswahili</option>
          </select>
          {!wallet.address ? (
            <Button onClick={wallet.connect}>Connect wallet</Button>
          ) : !wallet.onFuji ? (
            <Button variant="secondary" onClick={wallet.switchToFuji}>
              Switch to Fuji
            </Button>
          ) : (
            <span className="rounded-lg border border-emerald-900 bg-emerald-950/40 px-3 py-1.5 text-xs text-emerald-200">
              Fuji · {shortAddress(wallet.address)}
            </span>
          )}
        </div>
      </div>
      {wallet.error && <div className="mx-auto max-w-6xl px-4 pb-2 text-xs text-red-300">{wallet.error.split('\n')[0]}</div>}
    </header>
  );
}
