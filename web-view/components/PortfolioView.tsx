import React, { useState } from 'react';
import { GamePhase } from '../types';
import type { Portfolio, Stonk } from '../types';
import { MAX_SHARES_PER_STONK } from '../constants';
import { CollectionIcon, ArrowUpIcon, ArrowDownIcon, BountySilhouetteIcon, SettingsIcon, SunIcon, MoonIcon } from './icons';
import StonkDetailModal from './StonkDetailModal';

interface PortfolioViewProps {
  portfolio: Portfolio;
  stonks: Stonk[];
  totalAssets: number;
  formatCurrency: (value: number) => React.ReactNode;
  onTrade: (stonkId: string, shares: number, type: 'BUY' | 'SELL') => void;
  lastTradedStonkId: string | null;
  theme: string;
  toggleTheme: () => void;
}

const PortfolioView: React.FC<PortfolioViewProps> = ({ portfolio, stonks, totalAssets, formatCurrency, onTrade, lastTradedStonkId, theme, toggleTheme }) => {
  const [selectedStonk, setSelectedStonk] = useState<Stonk | null>(null);

  const holdingsWithValue = portfolio.holdings.map(holding => {
    const stonk = stonks.find(s => s.id === holding.stonkId);
    if (!stonk) return null;
    return {
      ...stonk,
      shares: holding.shares,
      value: stonk.price * holding.shares
    };
  }).filter((h): h is NonNullable<typeof h> => h !== null);

  const portfolioValue = holdingsWithValue.reduce((acc, h) => acc + (h?.value || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-serif font-bold text-ink-brown dark:text-parchment-light">StrawHat_Luffy</h1>
        <div className="flex items-center space-x-2">
            <button onClick={toggleTheme} className="p-2 rounded-full bg-parchment-dark dark:bg-sea-deep hover:bg-opacity-80 transition-colors text-ink-brown dark:text-parchment-light border-2 border-ink-brown/20 dark:border-parchment-light/20 shadow-parchment dark:shadow-none">
                 {theme === 'light' ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
            </button>
            <button className="p-2 rounded-full text-ink-brown/70 dark:text-parchment-light/70 hover:bg-parchment-dark dark:hover:bg-sea-deep transition-colors">
                <SettingsIcon className="w-6 h-6" />
            </button>
        </div>
      </div>

      <div className="flex items-center space-x-3 text-parchment-light -mt-4">
          <p className="text-sm opacity-80 font-sans text-ink-brown/80 dark:text-parchment-light/80">Review your assets and manage your crew of Stonkx.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-parchment-dark dark:bg-sea-deep rounded-lg shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 text-ink-brown dark:text-parchment-light">
            <div className="text-sm font-semibold opacity-80 font-serif">Portfolio Value</div>
            <div className="text-3xl font-bold font-sans">{formatCurrency(portfolioValue)}</div>
        </div>
         <div className="p-4 bg-parchment-dark dark:bg-sea-deep rounded-lg shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 text-ink-brown dark:text-parchment-light">
            <div className="text-sm font-semibold opacity-80 font-serif">Stonkit Balance</div>
            <div className="text-3xl font-bold font-sans">{formatCurrency(portfolio.berryBalance)}</div>
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-2">My Stonkx</h3>
        <div className="space-y-3">
          {holdingsWithValue.length > 0 ? (
            holdingsWithValue.map(holding => (
              <div 
                key={holding.id} 
                onClick={() => setSelectedStonk(holding)}
                className={`card-parchment p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 shadow-parchment dark:shadow-none hover:shadow-parchment-lg hover:border-ink-brown/40 hover:-translate-y-1 dark:hover:border-parchment-light/40 ${
                    lastTradedStonkId === holding.id ? 'bg-ink-brown/10 !border-ink-brown dark:!border-gold-coin' : 'border-ink-brown/20 dark:border-parchment-light/20'
                }`}
              >
                 <div className="flex items-center w-full space-x-3 relative z-10">
                    <div className="w-16 h-16 rounded-full flex-shrink-0 bg-parchment-dark dark:bg-sea-deep border-4 border-ink-brown/80 dark:border-parchment-light/80 flex items-center justify-center shadow-inner">
                      <BountySilhouetteIcon className="w-10 h-10 text-ink-brown/70 dark:text-parchment-light/70" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-serif font-bold text-ink-brown dark:text-parchment-light text-xl leading-tight truncate">{holding.name} ({holding.id})</div>
                      <div className="text-sm text-ink-brown/80 dark:text-parchment-light/80 font-sans">{holding.shares} shares</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-sans font-bold text-xl text-ink-brown dark:text-parchment-light">{formatCurrency(holding.value)}</div>
                       <div className={`text-sm font-semibold mt-1 flex items-center justify-end ${holding.change >= 0 ? 'text-bull-green' : 'text-bear-red'}`}>
                        {holding.change >= 0 ? <ArrowUpIcon className="w-4 h-4"/> : <ArrowDownIcon className="w-4 h-4"/>} 
                        <span className="ml-1">{holding.changePercent.toFixed(2)}%</span>
                      </div>
                    </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-ink-brown/70 dark:text-parchment-light/70 bg-sea-shallow/30 rounded-lg">
              You don't own any Stonkx yet. Go to the Market to start your collection!
            </div>
          )}
        </div>
      </div>
      <StonkDetailModal 
        stonk={selectedStonk} 
        onClose={() => setSelectedStonk(null)}
        formatCurrency={formatCurrency}
        portfolio={portfolio}
        onTrade={onTrade}
        gamePhase={GamePhase.TRADING} // Always allow trading from portfolio
      />
    </div>
  );
};

export default PortfolioView;