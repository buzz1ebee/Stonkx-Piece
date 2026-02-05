import React from 'react';
import type { LeaderboardEntry, Stonk } from '../types';
import { GamePhase } from '../types';
import ChapterSummary from './ChapterSummary';
import { TrendingUpIcon, CoinIcon } from './icons';

interface CommunityViewProps {
  leaderboard: LeaderboardEntry[];
  formatCurrency: (value: number) => React.ReactNode;
  gamePhase: GamePhase;
  handleSimulateSettlement: () => void;
  charactersForVoting: Stonk[];
  onVote: (stonkId: string, vote: number) => void;
  currentChapterSummary: string | null;
  isCommunityLoading: boolean;
  marketSentimentReport: string;
  previousChapterVotingResults: { stonk: Stonk; vote: number; }[];
}

const CommunityView: React.FC<CommunityViewProps> = ({ 
  leaderboard, 
  formatCurrency, 
  gamePhase, 
  handleSimulateSettlement, 
  charactersForVoting,
  onVote,
  currentChapterSummary,
  isCommunityLoading,
  marketSentimentReport,
  previousChapterVotingResults
}) => {

  const rankedTraders = React.useMemo(() => {
    return leaderboard
      .map(trader => {
        const growth = trader.initialValue === 0 ? 0 : ((trader.currentValue - trader.initialValue) / trader.initialValue) * 100;
        return { ...trader, growth };
      })
      .sort((a, b) => b.growth - a.growth);
  }, [leaderboard]);
  
  const getVoteLabel = (vote: number): 'Bearish' | 'Steady' | 'Bullish' => {
      if (vote < -1) return 'Bearish';
      if (vote > 1) return 'Bullish';
      return 'Steady';
  }

  return (
    <div className="space-y-6 animate-fade-in">
        <h1 className="text-3xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-4">Community Hub</h1>
       <div className="text-ink-brown dark:text-parchment-light">
            <p className="text-sm opacity-80 font-sans">Read the latest events and vote to influence the market.</p>
        </div>

      <ChapterSummary summary={currentChapterSummary} isLoading={isCommunityLoading} />

      <div>
        <h3 className="text-2xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-2">Live Voting</h3>
        <div className="p-4 bg-parchment-light dark:bg-sea-shallow rounded-lg shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 space-y-4">
            <p className="text-sm text-ink-brown/80 dark:text-parchment-light/80">Influence the market! Your votes will impact prices during the next settlement.</p>
            <div className="space-y-3">
            {isCommunityLoading ? (
                 <div className="text-center text-ink-brown/70 dark:text-parchment-light/70 p-4">Loading characters for voting...</div>
            ) : charactersForVoting.length > 0 ? (
                charactersForVoting.map(stonk => (
                    <div key={stonk.id} className="p-3 bg-parchment-dark dark:bg-sea-deep rounded-lg shadow-inner border border-ink-brown/10 dark:border-parchment-light/10">
                        <div className="font-bold font-serif text-ink-brown dark:text-parchment-light mb-2">{stonk.name}</div>
                        <div className="grid grid-cols-3 gap-2">
                            {stonk.votingOptions?.map(option => {
                                const label = getVoteLabel(option);
                                const isSelected = stonk.vote === option;
                                let colorClasses = '';
                                if (isSelected) {
                                    if(label === 'Bullish') colorClasses = 'bg-bull-green text-white border-bull-green/50 ring-2 ring-bull-green';
                                    else if (label === 'Bearish') colorClasses = 'bg-bear-red text-white border-bear-red/50 ring-2 ring-bear-red';
                                    else colorClasses = 'bg-neutral-gray text-white border-neutral-gray/50 ring-2 ring-neutral-gray';
                                } else {
                                     if(label === 'Bullish') colorClasses = 'text-bull-green hover:bg-bull-green/10 dark:hover:bg-bull-green/20';
                                    else if (label === 'Bearish') colorClasses = 'text-bear-red hover:bg-bear-red/10 dark:hover:bg-bear-red/20';
                                    else colorClasses = 'text-neutral-gray hover:bg-neutral-gray/10 dark:hover:bg-neutral-gray/20';
                                }

                                return (
                                    <button 
                                        key={option} 
                                        onClick={() => onVote(stonk.id, option)}
                                        disabled={gamePhase === GamePhase.SETTLEMENT}
                                        className={`p-2 rounded-md font-semibold text-center transition-all border-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm
                                            ${isSelected ? colorClasses : `${colorClasses} bg-parchment-light dark:bg-sea-shallow border-transparent`}
                                        `}
                                    >
                                        <div>{label}</div>
                                        <div className="font-bold">{option > 0 ? '+' : ''}{option}%</div>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center text-ink-brown/70 dark:text-parchment-light/70 p-4">No characters were featured for voting in this chapter.</div>
            )}
            </div>
            <button 
                onClick={handleSimulateSettlement} 
                className="w-full px-4 py-3 bg-parchment-dark dark:bg-sea-deep text-ink-brown dark:text-parchment-light rounded-md disabled:opacity-50 disabled:cursor-not-allowed font-bold font-serif text-lg whitespace-nowrap hover:bg-ink-brown hover:text-parchment-light dark:hover:bg-parchment-light dark:hover:text-ink-brown transition-colors border-2 border-ink-brown/80 dark:border-parchment-light/80 shadow-md" 
                disabled={gamePhase !== GamePhase.TRADING || isCommunityLoading}
            >
                {gamePhase === GamePhase.TRADING ? 'Finalize Votes & Settle Market' : 'Settling...'}
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
            <h3 className="text-2xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-2">Previous Chapter Sentiment</h3>
            <div className="p-4 bg-parchment-light dark:bg-sea-shallow rounded-lg shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 min-h-[150px]">
                <p className="text-sm text-ink-brown/90 dark:text-parchment-light/90 italic">"{marketSentimentReport}"</p>
                {previousChapterVotingResults.length > 0 && (
                    <div className="mt-4 pt-4 border-t-2 border-dashed border-ink-brown/20 dark:border-parchment-light/20">
                        <h4 className="font-semibold font-serif text-ink-brown dark:text-parchment-light text-sm mb-2">Final Tallies:</h4>
                        <ul className="text-sm text-ink-brown/80 dark:text-parchment-light/80 space-y-1">
                            {previousChapterVotingResults.map(({ stonk, vote }) => (
                                <li key={stonk.id} className="flex justify-between">
                                  <span>{stonk.name}</span>
                                  <span className={`font-semibold ${vote > 0 ? 'text-bull-green' : 'text-bear-red'}`}>
                                      {vote > 0 ? '+' : ''}{vote}%
                                  </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
        
        <div>
          <h3 className="text-2xl font-serif font-bold text-ink-brown dark:text-parchment-light mb-2">Top Traders</h3>
          <div className="space-y-2">
            {rankedTraders.slice(0, 3).map((entry, index) => {
              const rank = index + 1;
              const isPositive = entry.growth >= 0;
              return (
                  <div key={entry.username} className="p-3 bg-parchment-light dark:bg-sea-shallow rounded-lg shadow-parchment dark:shadow-none border-2 border-ink-brown/20 dark:border-parchment-light/20 flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2 shadow-inner text-ink-brown dark:text-parchment-light
                      ${rank === 1 ? 'bg-ink-brown text-parchment-light dark:bg-gold-coin dark:text-ink-brown border-ink-brown/30 dark:border-gold-coin/30' : ''}
                      ${rank === 2 ? 'bg-neutral-gray/40 border-ink-brown/30 dark:border-neutral-gray/30' : ''}
                      ${rank === 3 ? 'bg-amber-600/40 border-ink-brown/30 dark:border-amber-600/30' : ''}
                  `}>
                      {rank}
                  </div>
                  <div className="flex-1">
                      <div className="font-bold font-serif text-ink-brown dark:text-parchment-light">{entry.username}</div>
                      <div className="text-sm text-ink-brown/80 dark:text-parchment-light/80 font-sans">{formatCurrency(entry.currentValue)}</div>
                  </div>
                  <div className={`text-right font-semibold text-lg ${isPositive ? 'text-bull-green' : 'text-bear-red'}`}>
                      {isPositive ? '+' : ''}{entry.growth.toFixed(2)}%
                  </div>
                  </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityView;