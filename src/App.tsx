import React, { useState } from 'react';
import { ConnectedWallet, InjectiveNetwork, MarketItem } from './types/injective';
import { INITIAL_MARKETS } from './data/mockInjectiveData';
import { Navbar } from './components/Navbar';
import { WalletModal } from './components/WalletModal';
import { LandingPage } from './components/LandingPage/LandingPage';
import { MarketTicker } from './components/Dashboard/MarketTicker';
import { PriceChart } from './components/Dashboard/PriceChart';
import { OrderBook } from './components/Dashboard/OrderBook';
import { TradingForm } from './components/Dashboard/TradingForm';
import { Portfolio } from './components/Dashboard/Portfolio';
import { ApiComparison } from './components/ApiExplorer/ApiComparison';
import { SdkPlayground } from './components/SdkPlayground/SdkPlayground';
import { WalletHub } from './components/WalletHub/WalletHub';
import { AiBootstrapper } from './components/AiScaffolding/AiBootstrapper';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('landing');
  const [network, setNetwork] = useState<InjectiveNetwork>('testnet');
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  const [wallet, setWallet] = useState<ConnectedWallet>({
    type: 'keplr',
    name: 'Keplr Wallet',
    injAddress: 'inj13v8a3q6pmyzvx6g5v2x24q9a3l45s95zqup3lz',
    ethAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    subaccountId: '0x71c7656ec7ab88b098defb751b7401b5f6d8976f000000000000000000000000',
    accountNumber: 142859,
    sequence: 42,
    balanceInj: 125.482,
    balanceUsdt: 2500,
    balanceAtom: 150,
    isConnected: false
  });

  const [markets] = useState<MarketItem[]>(INITIAL_MARKETS);
  const [selectedMarket, setSelectedMarket] = useState<MarketItem>(INITIAL_MARKETS[0]);
  const [customPrice, setCustomPrice] = useState<number | null>(null);

  const [userOrders, setUserOrders] = useState<Array<{
    ticker: string;
    type: 'BUY' | 'SELL';
    price: number;
    quantity: number;
    total: number;
  }>>([]);

  const handleOrderExecuted = (newOrder: {
    ticker: string;
    type: 'BUY' | 'SELL';
    price: number;
    quantity: number;
    total: number;
  }) => {
    setUserOrders(prev => [newOrder, ...prev]);
    setWallet(prev => ({
      ...prev,
      balanceInj: newOrder.type === 'BUY' ? prev.balanceInj + newOrder.quantity : Math.max(0, prev.balanceInj - newOrder.quantity),
      balanceUsdt: newOrder.type === 'BUY' ? Math.max(0, prev.balanceUsdt - newOrder.total) : prev.balanceUsdt + newOrder.total
    }));
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 font-sans selection:bg-[#00D1FF] selection:text-black flex flex-col">
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        network={network}
        setNetwork={setNetwork}
        wallet={wallet}
        onOpenWalletModal={() => setIsWalletModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-12">
        {/* Landing Page */}
        {currentTab === 'landing' && (
          <LandingPage
            markets={markets}
            wallet={wallet}
            onOpenWalletModal={() => setIsWalletModalOpen(true)}
            onEnterStudio={() => setCurrentTab('dashboard')}
          />
        )}

        {/* Tab 1: Defined Dashboard Project */}
        {currentTab === 'dashboard' && (
          <div className="space-y-4">
            {/* Live Market Ticker Banner */}
            <MarketTicker
              markets={markets}
              selectedMarket={selectedMarket}
              onSelectMarket={(m) => {
                setSelectedMarket(m);
                setCustomPrice(null);
              }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-2">
              {/* Trading Workspace Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Price Chart */}
                <div className="lg:col-span-8">
                  <PriceChart market={selectedMarket} />
                </div>

                {/* Orderbook Depth */}
                <div className="lg:col-span-4">
                  <OrderBook
                    market={selectedMarket}
                    onSelectPrice={(p) => setCustomPrice(p)}
                  />
                </div>
              </div>

              {/* Trade Execution & Portfolio Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4">
                  <TradingForm
                    market={selectedMarket}
                    wallet={wallet}
                    customPrice={customPrice}
                    onOrderExecuted={handleOrderExecuted}
                  />
                </div>

                <div className="lg:col-span-8">
                  <Portfolio
                    wallet={wallet}
                    userOrders={userOrders}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Index API vs Chain API Explorer */}
        {currentTab === 'api-explorer' && <ApiComparison />}

        {/* Tab 3: Injective TypeScript SDK Playground */}
        {currentTab === 'sdk-playground' && <SdkPlayground />}

        {/* Tab 4: Wallet Integration & Tx Dispatcher Hub */}
        {currentTab === 'wallet-hub' && (
          <WalletHub
            wallet={wallet}
            setWallet={setWallet}
            onOpenWalletModal={() => setIsWalletModalOpen(true)}
          />
        )}

        {/* Tab 5: AI-Assisted Scaffolding Tools (Gemini AI) */}
        {currentTab === 'ai-scaffolding' && <AiBootstrapper />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a] bg-[#080808] py-6 text-center text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>Jr.'s Studio • Injective Developer Platform • Built with React & Express</p>
          <div className="flex items-center space-x-4">
            <span className="text-[#00D1FF]">@injectivelabs/sdk-ts v1.12</span>
            <span className="text-[#0057FF]">Gemini 3.6 Flash</span>
          </div>
        </div>
      </footer>

      {/* Multi-Wallet Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        wallet={wallet}
        setWallet={setWallet}
      />
    </div>
  );
}
