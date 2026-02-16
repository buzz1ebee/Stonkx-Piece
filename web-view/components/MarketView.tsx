import React, { useState, useMemo } from 'react';
import { GamePhase } from '../types';
import type { Stonk, Portfolio } from '../types';
import { POPULAR_STONK_IDS } from '../constants';
import { SearchIcon, ArrowUpIcon, ArrowDownIcon, BountySilhouetteIcon, HeartIcon } from './icons';
import StonkDetailModal from './StonkDetailModal';

interface MarketViewProps {
  stonks: Stonk[];
  portfolio: Portfolio;
  onTrade: (stonkId: string, shares: number, type: 'BUY' | 'SELL') => void;
  formatCurrency: (value: number) => React.ReactNode;
  gamePhase: GamePhase;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

type SortKey = 'name' | 'price' | 'changePercent';
type SortOrder = 'asc' | 'desc';


export const StonkCard: React.FC<{
    formatCurrency: (value: number) => React.ReactNode;
    onClick: () => void;
    stonk: Stonk;
    isFavorite: boolean;
    onToggleFavorite: (e: React.MouseEvent) => void;
    sharesOwned?: number;
}> = ({ stonk, formatCurrency, onClick, isFavorite, onToggleFavorite, sharesOwned }) => {
    
    return (
        <div 
            onClick={onClick}
            className="card-parchment p-3 rounded-lg border-2 border-ink-brown/20 dark:border-parchment-light/20 cursor-pointer transition-all duration-300 shadow-parchment dark:shadow-none hover:shadow-parchment-lg hover:border-ink-brown/40 hover:-translate-y-1 dark:hover:border-parchment-light/40"
        >
            <div className="flex items-center w-full space-x-3 relative z-10">
                <div className="w-16 h-16 rounded-full flex-shrink-0 bg-parchment-dark dark:bg-sea-deep border-4 border-ink-brown/80 dark:border-parchment-light/80 flex items-center justify-center shadow-inner relative">
                  <BountySilhouetteIcon className="w-10 h-10 text-ink-brown/70 dark:text-parchment-light/70" />
                  {sharesOwned && sharesOwned > 0 && (
                      <div className="absolute -top-1 -right-1 bg-ocean-blue text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-parchment-light shadow-sm z-30">
                          x{sharesOwned}
                      </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                    <div className="font-serif font-bold text-ink-brown dark:text-parchment-light text-xl leading-tight truncate">{stonk.name}</div>
                    <div className="flex items-center space-x-2 mt-1">
                        <div className="text-xs font-sans text-white bg-ocean-blue px-2 py-0.5 rounded-full inline-block">{stonk.id}</div>
                        <button 
                            onClick={onToggleFavorite}
                            className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors z-20 group"
                        >
                             <HeartIcon className={`w-5 h-5 transition-colors ${isFavorite ? 'text-bear-red fill-current' : 'text-neutral-gray group-hover:text-bear-red'}`} filled={isFavorite} />
                        </button>
                    </div>
                </div>

                <div className="text-right flex-shrink-0">
                    <div className="font-sans font-bold text-xl text-ink-brown dark:text-parchment-light">{formatCurrency(stonk.price)}</div>
                    <div className={`text-sm font-semibold mt-1 flex items-center justify-end ${stonk.change >= 0 ? 'text-bull-green' : 'text-bear-red'}`}>
                        {stonk.change >= 0 ? <ArrowUpIcon className="w-4 h-4"/> : <ArrowDownIcon className="w-4 h-4"/>} 
                        <span className="ml-1">{Math.abs(stonk.change).toFixed(2)} ({stonk.changePercent.toFixed(2)}%)</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MarketView: React.FC<MarketViewProps> = ({ stonks, portfolio, onTrade, formatCurrency, gamePhase, favorites, onToggleFavorite }) => {
  const [selectedStonkForDetails, setSelectedStonkForDetails] = useState<Stonk | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'popular' | 'all' | 'favorites'>('popular');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const handleShowDetails = (stonk: Stonk) => {
    setSelectedStonkForDetails(stonk);
  };
  
  const handleSort = (newSortKey: SortKey) => {
      if (newSortKey === sortKey) {
          setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
      } else {
          setSortKey(newSortKey);
          if (newSortKey === 'name') setSortOrder('asc');
          else setSortOrder('desc');
      }
  }

  const displayedStonks = useMemo(() => {
    let filteredStonks = stonks;

    if (activeTab === 'popular') {
        const popularSet = new Set(POPULAR_STONK_IDS);
        filteredStonks = stonks.filter(s => popularSet.has(s.id));
    } else if (activeTab === 'favorites') {
        filteredStonks = stonks.filter(s => favorites.includes(s.id));
    }

    if (searchTerm) {
        const lowerCaseSearch = searchTerm.toLowerCase();
        filteredStonks = filteredStonks.filter(s =>
            s.name.toLowerCase().includes(lowerCaseSearch) ||
            s.id.toLowerCase().includes(lowerCaseSearch)
        );
    }

    const sortedStonks = [...filteredStonks].sort((a, b) => {
        if (sortKey === 'name') {
            return a.name.localeCompare(b.name);
        }
        return a[sortKey] - b[sortKey];
    });

    if (sortOrder === 'desc') {
        sortedStonks.reverse();
    }

    return sortedStonks;
  }, [stonks, activeTab, searchTerm, sortKey, sortOrder, favorites]);

  const SortButton: React.FC<{ label: string; currentSortKey: SortKey }> = ({ label, currentSortKey }) => {
    const isActive = sortKey === currentSortKey;
    const Icon = sortOrder === 'asc' ? ArrowUpIcon : ArrowDownIcon;
    return (
        <button 
            onClick={() => handleSort(currentSortKey)}
            className={`flex items-center px-3 py-1.5 rounded-md text-xs font-semibold transition-colors shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 ${
                isActive ? 'bg-ocean-blue text-white' : 'bg-parchment-light dark:bg-sea-deep hover:bg-parchment-dark dark:hover:bg-sea-shallow'
            }`}
        >
            {label}
            {isActive && <Icon className="w-3 h-3 ml-1" />}
        </button>
    )
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="text-3xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-4">Grand Line Market</h1>
      <div className="text-ink-brown dark:text-parchment-light">
        <p className="text-sm opacity-80 font-sans">Trade Stonkx of the world’s most wanted pirates.</p>
      </div>
      
      <div className="space-y-3">
        <div className="relative p-0.5 bg-gradient-to-br from-ink-brown via-parchment-dark to-ink-brown dark:from-parchment-light/50 dark:via-sea-deep dark:to-parchment-light/50 rounded-lg shadow-md">
            <div className="relative bg-parchment-light dark:bg-sea-deep rounded-md flex items-center">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-brown/60 dark:text-parchment-light/60" />
                <input 
                    type="text"
                    placeholder="Search by name or ticker code"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent border-0 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-ocean-blue focus:outline-none shadow-inner"
                />
            </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="p-1 bg-parchment-dark dark:bg-sea-deep rounded-lg flex space-x-1 shadow-inner border-2 border-ink-brown/10 dark:border-parchment-light/10 overflow-x-auto">
                <button onClick={() => setActiveTab('popular')} className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${activeTab === 'popular' ? 'bg-ocean-blue text-white shadow-md' : 'hover:bg-parchment-light/50 dark:hover:bg-sea-shallow text-ink-brown dark:text-parchment-light'}`}>Popular</button>
                <button onClick={() => setActiveTab('all')} className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${activeTab === 'all' ? 'bg-ocean-blue text-white shadow-md' : 'hover:bg-parchment-light/50 dark:hover:bg-sea-shallow text-ink-brown dark:text-parchment-light'}`}>All</button>
                <button onClick={() => setActiveTab('favorites')} className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors whitespace-nowrap flex items-center ${activeTab === 'favorites' ? 'bg-ocean-blue text-white shadow-md' : 'hover:bg-parchment-light/50 dark:hover:bg-sea-shallow text-ink-brown dark:text-parchment-light'}`}>
                    Favorites <HeartIcon className={`w-3 h-3 ml-1 ${activeTab === 'favorites' ? 'text-white' : 'text-bear-red'}`} filled={true} />
                </button>
            </div>
            <div className="flex items-center space-x-2">
                <span className="text-xs text-ink-brown/70 dark:text-parchment-light/70 font-semibold">Sort by:</span>
                <SortButton label="Name" currentSortKey="name" />
                <SortButton label="Price" currentSortKey="price" />
                <SortButton label="%" currentSortKey="changePercent" />
            </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {displayedStonks.length > 0 ? displayedStonks.map(stonk => {
             const holding = portfolio.holdings.find(h => h.stonkId === stonk.id);
             return (
              <StonkCard 
                key={stonk.id} 
                stonk={stonk} 
                formatCurrency={formatCurrency} 
                onClick={() => handleShowDetails(stonk)}
                isFavorite={favorites.includes(stonk.id)}
                onToggleFavorite={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(stonk.id);
                }}
                sharesOwned={holding ? holding.shares : 0}
              />
            );
        }) : (
            <div className="text-center py-8 text-ink-brown/70 dark:text-parchment-light/70 bg-sea-shallow/30 rounded-lg lg:col-span-2">
                No characters found.
            </div>
        )}
      </div>

      <StonkDetailModal
        stonk={selectedStonkForDetails}
        onClose={() => setSelectedStonkForDetails(null)}
        formatCurrency={formatCurrency}
        portfolio={portfolio}
        onTrade={onTrade}
        gamePhase={gamePhase}
      />
    </div>
  );
};

export default MarketView;