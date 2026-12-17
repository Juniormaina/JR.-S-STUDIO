import type { Tab } from './Navbar';
import { Button, Card } from './ui';

const STEPS = [
  { n: '1', title: 'Describe it', text: 'Say what you want in plain English or Kiswahili, or start from a ready template such as a chama savings group.' },
  { n: '2', title: 'Understand it', text: 'Read what it does, who controls it and what can go wrong, in everyday words. Code is one click away.' },
  { n: '3', title: 'Deploy to Fuji', text: 'Deploy to the Avalanche test network with your wallet. Test AVAX is free and nothing here uses real money.' },
  { n: '4', title: 'Use it', text: 'Call your deployed contract from an auto-generated page. If something fails, paste the error and get a plain explanation.' },
];

export function Home({ setTab }: { setTab: (t: Tab) => void }) {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-medium text-[#e84142]">For students, newcomers and vibe coders</p>
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Learn to ship on Avalanche, from first idea to mainnet-ready.</h1>
        <p className="text-lg text-gray-400">
          Writing the contract is only the start. Follow a short, plain-language path: build it, deploy it to the Fuji testnet, test it, verify it, connect an app
          and check honestly whether it is ready for real money.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button onClick={() => setTab('learn')}>Start learning</Button>
          <Button variant="secondary" onClick={() => setTab('build')}>
            Build a contract
          </Button>
          <Button variant="secondary" onClick={() => setTab('explain')}>
            I have an error to understand
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <Card key={s.n}>
            <div className="mb-2 grid h-7 w-7 place-items-center rounded-full bg-[#e84142]/15 text-sm font-semibold text-[#ff6b6c]">{s.n}</div>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-gray-400">{s.text}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Please read">
          <ul className="list-disc space-y-2 pl-5 text-sm text-gray-300">
            <li>Testnet only. Everything deploys to Avalanche Fuji, where the coins have no value.</li>
            <li>AI-written contracts are unaudited. Never move real money with one until an experienced developer has reviewed it.</li>
            <li>We never ask for your seed phrase or private key in the browser. Your wallet signs everything.</li>
          </ul>
        </Card>
        <Card title="What this is not">
          <p className="text-sm text-gray-300">
            It does not create L1s, run nodes, stake, bridge or provide a faucet. The Avalanche Builder Hub already does those well, so we link to it instead of
            copying it.
          </p>
          <Button variant="ghost" className="mt-3 -ml-3" onClick={() => setTab('next')}>
            See the next steps →
          </Button>
        </Card>
      </div>
    </div>
  );
}
