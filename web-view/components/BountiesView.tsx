import React from 'react';
import type { Bounty } from '../types';
import { CoinIcon, BountyIcon, GiftIcon, BeliIcon } from './icons';

interface BountyWithProgress extends Bounty {
    isCompleted: boolean;
    claimed: boolean;
}

interface BountiesViewProps {
  bounties: BountyWithProgress[];
  onClaim: (bountyId: string) => void;
  dailyBonusStatus: 'hidden' | 'available' | 'claimed';
  onClaimDailyBonus: () => void;
  dailyBonusAmount: number;
}

const BountiesView: React.FC<BountiesViewProps> = ({ bounties, onClaim, dailyBonusStatus, onClaimDailyBonus, dailyBonusAmount }) => {
  const claimableBounties = bounties.filter(b => b.isCompleted && !b.claimed);
  const inProgressBounties = bounties.filter(b => !b.isCompleted);
  const claimedBounties = bounties.filter(b => b.claimed);

  const DailyBonusItem = () => (
    <div className="p-3 rounded-lg border-2 flex items-center gap-3 transition-all bg-parchment-dark dark:bg-sea-deep border-ink-brown/50 dark:border-parchment-light/30 shadow-parchment dark:shadow-none">
      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-ink-brown/10 dark:bg-parchment-light/10">
        <GiftIcon className="w-6 h-6 text-ink-brown dark:text-parchment-light" />
      </div>
      <div className="flex-1">
        <h3 className="font-bold font-serif text-ink-brown dark:text-parchment-light">Daily Login Bonus</h3>
        <p className="text-sm text-ink-brown/80 dark:text-parchment-light/80">Claim your daily treasure!</p>
      </div>
      {dailyBonusStatus === 'claimed' ? (
        <div className="text-center px-3 py-2 rounded-md font-semibold text-bull-green text-sm">
          Claimed
        </div>
      ) : (
        <button onClick={onClaimDailyBonus} className="px-4 py-2 bg-ink-brown text-parchment-light rounded-md font-bold whitespace-nowrap hover:bg-ink-brown/80 transition-colors text-sm shadow-md border-2 border-ink-brown/20 dark:border-parchment-light/20">
          Claim <BeliIcon className="inline w-4 h-4 ml-1" /> {dailyBonusAmount.toLocaleString()}
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
        <h1 className="text-3xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-4">Bounties & Rewards</h1>
       <div className="text-ink-brown dark:text-parchment-light">
            <p className="text-sm opacity-80 font-sans">Complete feats across the Grand Line to claim treasure.</p>
        </div>
      
      <div className="space-y-6">
        {(dailyBonusStatus === 'available' || claimableBounties.length > 0) && (
            <div className="space-y-3">
                <h4 className="text-sm font-semibold text-ink-brown dark:text-parchment-light uppercase tracking-wider px-1 font-serif">Claimable Rewards</h4>
                {dailyBonusStatus === 'available' && <DailyBonusItem />}
                {claimableBounties.map(bounty => (
                    <div key={bounty.id} className="p-3 rounded-lg border-2 flex items-center gap-3 transition-all bg-parchment-dark dark:bg-sea-deep border-ink-brown/50 dark:border-parchment-light/30 shadow-parchment dark:shadow-none">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-ink-brown/10 dark:bg-parchment-light/10">
                            <BountyIcon className="w-6 h-6 text-ink-brown dark:text-parchment-light" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold font-serif text-ink-brown dark:text-parchment-light">{bounty.title}</h3>
                            <p className="text-xs text-ink-brown/80 dark:text-parchment-light/80">{bounty.description}</p>
                        </div>
                        <button onClick={() => onClaim(bounty.id)} className="px-4 py-2 bg-ink-brown text-parchment-light rounded-md font-bold whitespace-nowrap hover:bg-ink-brown/80 transition-colors text-sm shadow-md border-2 border-ink-brown/20 dark:border-parchment-light/20 flex flex-col items-center justify-center leading-tight">
                            <span>Claim</span>
                            <span className="flex items-center text-xs"><BeliIcon className="inline w-3 h-3 mr-0.5" /> {bounty.reward.toLocaleString()}</span>
                        </button>
                    </div>
                ))}
            </div>
        )}

        {inProgressBounties.length > 0 && (
          <div className="space-y-3">
              <h4 className="text-sm font-semibold text-ink-brown/70 dark:text-parchment-light/70 uppercase tracking-wider px-1 font-serif">Available Bounties</h4>
              {inProgressBounties.map(bounty => (
                  <div key={bounty.id} className="p-3 rounded-lg flex items-center gap-3 transition-all bg-parchment-light dark:bg-sea-shallow/40 border-2 border-ink-brown/10 dark:border-parchment-light/10 text-ink-brown/70 dark:text-parchment-light/70">
                       <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-ink-brown/10 dark:bg-parchment-light/10">
                          <BountyIcon className="w-6 h-6 text-ink-brown/50 dark:text-parchment-light/50" />
                      </div>
                      <div className="flex-1">
                          <h3 className="font-bold font-serif text-ink-brown dark:text-parchment-light">{bounty.title}</h3>
                          <p className="text-xs opacity-80">{bounty.description}</p>
                      </div>
                      <div className="text-center px-3 py-2 rounded-md font-semibold text-sm flex flex-col items-center justify-center leading-tight">
                          <span>Reward</span>
                          <span className="flex items-center text-xs text-ink-brown/80 dark:text-parchment-light/80"><BeliIcon className="inline w-3 h-3 mr-0.5" /> {bounty.reward.toLocaleString()}</span>
                      </div>
                  </div>
              ))}
          </div>
        )}

        {(dailyBonusStatus === 'claimed' || claimedBounties.length > 0) && (
            <div className="space-y-3">
                <h4 className="text-sm font-semibold text-ink-brown/70 dark:text-parchment-light/70 uppercase tracking-wider px-1 font-serif">Claimed History</h4>
                {dailyBonusStatus === 'claimed' && <DailyBonusItem />}
                {claimedBounties.map(bounty => (
                    <div key={bounty.id} className="p-3 rounded-lg flex items-center gap-3 transition-all bg-parchment-light/50 dark:bg-sea-shallow/30 opacity-70">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-ink-brown/10 dark:bg-parchment-light/10">
                            <BountyIcon className="w-6 h-6 text-ink-brown/50 dark:text-parchment-light/50" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold font-serif text-ink-brown/80 dark:text-parchment-light/80 line-through">{bounty.title}</h3>
                            <p className="text-xs text-ink-brown/60 dark:text-parchment-light/60">{bounty.description}</p>
                        </div>
                        <div className="text-center px-3 py-2 rounded-md font-semibold text-bull-green/70 text-sm flex items-center">
                            +<BeliIcon className="inline w-4 h-4 mx-1" /> {bounty.reward.toLocaleString()}
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default BountiesView;