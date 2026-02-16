import React, { useState } from 'react';
import type { Bounty, Stonk, Portfolio, GamePhase } from '../types';
import { BountyIcon, GiftIcon, BeliIcon } from './icons';
import { StonkCard } from './MarketView';
import StonkDetailModal from './StonkDetailModal';

interface BountyWithProgress extends Bounty {
    isCompleted: boolean;
    claimed: boolean;
}

interface LogbookViewProps {
  // Bounties Props
  bounties: BountyWithProgress[];
  onClaim: (bountyId: string) => void;
  dailyBonusStatus: 'hidden' | 'available' | 'claimed';
  onClaimDailyBonus: () => void;
  dailyBonusAmount: number;
  formatCurrency: (value: number) => React.ReactNode;
  // Portfolio Props
  stonks: Stonk[];
  portfolio: Portfolio;
  // New Props for StonkCard/Modal
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onTrade: (stonkId: string, shares: number, type: 'BUY' | 'SELL') => void;
  gamePhase: GamePhase;
}

const LogbookView: React.FC<LogbookViewProps> = ({ 
    bounties, onClaim, dailyBonusStatus, onClaimDailyBonus, dailyBonusAmount, formatCurrency,
    stonks, portfolio, favorites, onToggleFavorite, onTrade, gamePhase
}) => {
  const [selectedStonkForDetails, setSelectedStonkForDetails] = useState<Stonk | null>(null);

  // --- Bounties Logic ---
  const claimableBounties = bounties.filter(b => b.isCompleted && !b.claimed);
  const inProgressBounties = bounties.filter(b => !b.isCompleted);

  // --- Portfolio Logic ---
  const ownedStonks = portfolio.holdings.map(holding => {
      const stonk = stonks.find(s => s.id === holding.stonkId);
      return stonk ? { ...stonk, shares: holding.shares } : null;
  }).filter((s): s is (Stonk & { shares: number }) => s !== null && s.shares > 0);

  return (
    <div className="h-full flex flex-col animate-fade-in gap-3 p-3">
        
        {/* SECTION 1: My Treasure (Portfolio) */}
        <div className="shrink-0 flex flex-col space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-parchment-light/60 px-1">My Treasure</h2>
            {ownedStonks.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {ownedStonks.map(stonk => (
                        <StonkCard 
                            key={stonk.id} 
                            stonk={stonk} 
                            formatCurrency={formatCurrency} 
                            onClick={() => setSelectedStonkForDetails(stonk)}
                            isFavorite={favorites.includes(stonk.id)}
                            onToggleFavorite={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(stonk.id);
                            }}
                            sharesOwned={stonk.shares}
                        />
                    ))}
                </div>
            ) : (
                <div className="p-4 rounded-lg bg-black/20 border border-parchment-light/5 text-center text-xs text-parchment-light/40 italic">
                    Your treasure chest is empty. Visit the Market to trade!
                </div>
            )}
        </div>

        {/* SECTION 2: Guidance State (Drawer) */}
        <div 
            className="flex flex-col border border-brand-light-blue/20 rounded-lg overflow-hidden bg-black/20 flex-1 transition-all duration-500 ease-spring"
        >
            {/* Header */}
            <div 
                className="h-10 shrink-0 flex items-center justify-between px-3 bg-brand-light-blue/10"
            >
                <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-brand-light-blue">Guidance</span>
                    {(dailyBonusStatus === 'available' || claimableBounties.length > 0) && (
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-light-blue opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-light-blue"></span>
                        </span>
                    )}
                </div>
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                 {/* Daily Bonus */}
                 {dailyBonusStatus !== 'hidden' && dailyBonusStatus !== 'claimed' && (
                    <div className="p-2.5 rounded-lg border border-brand-light-blue/30 bg-brand-light-blue/10 flex items-center justify-between animate-pulse-subtle">
                         <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-brand-light-blue/20 rounded-full">
                                <GiftIcon className="w-3.5 h-3.5 text-brand-light-blue" />
                            </div>
                            <div>
                                <div className="font-bold text-parchment-light text-xs">Daily Supply</div>
                                <div className="text-[9px] text-brand-light-blue uppercase tracking-wider">Available</div>
                            </div>
                         </div>
                         <button 
                            onClick={(e) => { e.stopPropagation(); onClaimDailyBonus(); }}
                            className="px-2.5 py-1 bg-brand-light-blue text-sea-deep text-[10px] font-bold uppercase rounded shadow-lg hover:bg-white transition-colors"
                         >
                             Claim <span className="ml-1 opacity-80">{formatCurrency(dailyBonusAmount)}</span>
                         </button>
                    </div>
                 )}

                 {/* Claimable Bounties */}
                 {claimableBounties.map(bounty => (
                    <div key={bounty.id} className="p-2.5 rounded-lg border border-brand-light-blue/30 bg-black/30 flex items-center justify-between group">
                        <div className="flex-1 min-w-0 pr-2">
                            <div className="font-bold text-parchment-light text-xs truncate">{bounty.title}</div>
                            <div className="text-[10px] text-parchment-light/60 truncate">{bounty.description}</div>
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onClaim(bounty.id); }}
                            className="shrink-0 px-2.5 py-1 bg-brand-light-blue/10 border border-brand-light-blue/50 text-brand-light-blue text-[10px] font-bold uppercase rounded hover:bg-brand-light-blue hover:text-sea-deep transition-all"
                        >
                            Claim <BeliIcon className="inline w-2 h-2 ml-0.5" />
                        </button>
                    </div>
                 ))}

                 {/* In Progress */}
                 {inProgressBounties.map(bounty => (
                    <div key={bounty.id} className="p-2.5 rounded-lg border border-white/5 bg-transparent flex items-center">
                        <div className="p-1.5 bg-white/5 rounded-full mr-3">
                             <BountyIcon className="w-3.5 h-3.5 text-parchment-light/40" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-bold text-parchment-light/80 text-xs truncate">{bounty.title}</div>
                            <div className="text-[10px] text-parchment-light/50 truncate">{bounty.description}</div>
                        </div>
                        <div className="text-[10px] text-brand-light-blue font-mono pl-2 whitespace-nowrap">
                            {formatCurrency(bounty.reward)}
                        </div>
                    </div>
                 ))}
                 
                 {inProgressBounties.length === 0 && claimableBounties.length === 0 && dailyBonusStatus !== 'available' && (
                     <div className="text-center py-4 text-xs text-parchment-light/40 italic">
                         No active guidance. You are free to roam.
                     </div>
                 )}
            </div>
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

export default LogbookView;
