import { Card } from './ui';

const LINKS = [
  { title: 'Get free test AVAX', text: 'Use the Fuji testnet faucet in the Builder Console.', href: 'https://build.avax.network/console' },
  { title: 'Launch your own L1', text: 'A guided wizard for creating an Avalanche L1 with its own validators and gas token.', href: 'https://build.avax.network/console' },
  { title: 'Learn properly with Academy', text: 'Structured courses from fundamentals to advanced L1 development.', href: 'https://build.avax.network/academy' },
  { title: 'Read the docs', text: 'Network details, APIs, nodes and precompiles.', href: 'https://build.avax.network/docs' },
  { title: 'Developer hub overview', text: 'BuilderKit UI components, the Academy and community programmes in one place.', href: 'https://avax.network/build/developer-hub' },
];

export function NextSteps() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold">When you outgrow the playground</h2>
        <p className="mt-2 text-gray-400">
          Jr.&apos;s Studio gets you to a first working contract. For infrastructure and production tooling, the official Avalanche Builder Hub is the place to go.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LINKS.map((l) => (
          <a key={l.title} href={l.href} target="_blank" rel="noreferrer" className="group">
            <Card className="h-full transition-colors group-hover:border-[#e84142]">
              <h3 className="font-semibold">
                {l.title} <span className="text-gray-500 group-hover:text-[#e84142]">↗</span>
              </h3>
              <p className="mt-1 text-sm text-gray-400">{l.text}</p>
            </Card>
          </a>
        ))}
      </div>
      <Card title="Before real money is involved">
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">
          <li>Have an experienced developer or an auditor review the contract.</li>
          <li>Test every action on Fuji, including the failure cases.</li>
          <li>Start with small amounts and a limited group of users.</li>
        </ul>
      </Card>
    </div>
  );
}
