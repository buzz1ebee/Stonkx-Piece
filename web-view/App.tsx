import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AppView, GamePhase } from './types';
import type { Stonk, Portfolio, LeaderboardEntry, Holding, BountyProgress } from './types';
import { INITIAL_STONKS, INITIAL_PORTFOLIO, LEADERBOARD_DATA, DAILY_LOGIN_BONUS, BOUNTIES_LIST, MAX_DIFFERENT_STONKS, MAX_SHARES_PER_STONK } from './constants';
import { CollectionIcon, ChartBarIcon, TrendingUpIcon, BountyIcon, CoinLogoIcon, BeliIcon } from './components/icons';
import PortfolioView from './components/PortfolioView';
import MarketView from './components/MarketView';
import CommunityView from './components/CommunityView';
import LogbookView from './components/LogbookView';
import WelcomeScreen from './components/WelcomeScreen';
import { generateChapterSummary, generateMarketSentimentReport } from './services/geminiService';

const generateVotingOptions = (): number[] => {
    const options = new Set<number>();
    // one negative, one positive, one small 'neutral'
    options.add(-(Math.floor(Math.random() * 8) + 2)); // -2 to -9
    options.add(Math.floor(Math.random() * 9) + 2); // 2 to 10

    // Add a small number close to zero, but not zero
    let neutral = 0;
    while(neutral === 0) {
        neutral = Math.floor(Math.random() * 3) - 1; // -1 or 1
    }
    options.add(neutral);
    
    return Array.from(options).sort((a,b) => a-b);
};


const getTodayDateString = () => new Date().toISOString().split('T')[0];

const App: React.FC = () => {
    const [hasEntered, setHasEntered] = useState(false);
    const [view, setView] = useState<AppView>(AppView.MARKET);
    const [gamePhase, setGamePhase] = useState<GamePhase>(GamePhase.TRADING);
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };

    const [stonks, setStonks] = useState<Stonk[]>(() =>
        INITIAL_STONKS.map(stonk => ({
            ...stonk,
            vote: undefined,
            votingOptions: generateVotingOptions(),
        }))
    );
    const [portfolio, setPortfolio] = useState<Portfolio>(INITIAL_PORTFOLIO);
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(LEADERBOARD_DATA);
    const [lastTradedStonkId, setLastTradedStonkId] = useState<string | null>(null);
    
    // Community View State
    const [isCommunityLoading, setIsCommunityLoading] = useState(true);
    const [currentChapterSummary, setCurrentChapterSummary] = useState<string | null>(null);
    const [charactersInCurrentChapter, setCharactersInCurrentChapter] = useState<Stonk[]>([]);
    const [marketSentimentReport, setMarketSentimentReport] = useState<string>('');
    const [previousChapterVotingResults, setPreviousChapterVotingResults] = useState<{ stonk: Stonk; vote: number; }[]>([]);


    // Gamification State
    const [dailyBonusStatus, setDailyBonusStatus] = useState<'hidden' | 'available' | 'claimed'>('hidden');
    
    const [bountyProgress, setBountyProgress] = useState<BountyProgress[]>(() => {
        try {
            const saved = localStorage.getItem('bountyProgress');
            return saved ? JSON.parse(saved) : BOUNTIES_LIST.map(b => ({ id: b.id, isCompleted: false, claimed: false }));
        } catch {
            return BOUNTIES_LIST.map(b => ({ id: b.id, isCompleted: false, claimed: false }));
        }
    });
    const [hasTraded, setHasTraded] = useState(() => {
        try {
            return localStorage.getItem('hasTraded') === 'true';
        } catch {
            return false;
        }
    });
    const [hasVoted, setHasVoted] = useState(() => {
        try {
            return localStorage.getItem('hasVoted') === 'true';
        } catch {
            return false;
        }
    });

    // Favorites State
    const [favorites, setFavorites] = useState<string[]>(() => {
        try {
            const saved = localStorage.getItem('favorites');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }, [favorites]);

    const handleToggleFavorite = (stonkId: string) => {
        setFavorites(prev => {
            if (prev.includes(stonkId)) {
                return prev.filter(id => id !== stonkId);
            } else {
                return [...prev, stonkId];
            }
        });
    };

    // --- Effects for Gamification ---
    useEffect(() => {
        if (!hasEntered) return;
        const lastLogin = localStorage.getItem('lastLoginDate');
        const today = getTodayDateString();
        if (lastLogin !== today) {
            setDailyBonusStatus('available');
        } else {
            setDailyBonusStatus('claimed');
        }
    }, [hasEntered]);
    
    // --- Effect for Initial Community Data Load ---
    useEffect(() => {
        if (!hasEntered) return;

        const initCommunityData = async () => {
            setIsCommunityLoading(true);
            
            // MOCK DATA FOR SCREENSHOTS
            const mockSummary = "The currents of destiny are shifting! The Cross Guild's influence rises as they place bounties on Marines, sending shockwaves through the Grand Line. Meanwhile, the Straw Hat Pirates depart Egghead Island, setting their sights on the legendary land of Elbaf. Ancient secrets are on the verge of being revealed, and the World Government is scrambling to maintain control. The market is volatile, with pirate stocks surging!";
            
            const mockCharacters = ['MDL', 'BUG', 'SHA', 'CRO', 'DMI', 'SAK', 'USO']; // Luffy, Buggy, Shanks, Croc, Mihawk, Akainu, Usopp
            const mockSentiment = "The market is in a frenzy! Cross Guild's aggressive moves have shaken faith in the Marines. Investors are extremely bullish on 'Emperor' stocks, particularly Buggy's guild. Caution is advised for Marine-affiliated assets.";
            
            const mockPreviousVotes = [
                { stonkId: 'BUG', vote: 15 },
                { stonkId: 'CRO', vote: 8 },
                { stonkId: 'DMI', vote: 5 },
                { stonkId: 'SAK', vote: -12 },
                 { stonkId: 'USO', vote: -3 }
            ];

            // Set Data
            setCurrentChapterSummary(mockSummary);
            
            const votingChars = stonks.filter(s => mockCharacters.includes(s.id));
            setCharactersInCurrentChapter(votingChars);
            
            setMarketSentimentReport(mockSentiment);
            
            const previousResults = mockPreviousVotes.map(r => {
                const s = stonks.find(st => st.id === r.stonkId);
                return s ? { stonk: s, vote: r.vote } : null;
            }).filter((r): r is { stonk: Stonk; vote: number } => r !== null);
            
            setPreviousChapterVotingResults(previousResults);

            setIsCommunityLoading(false);
        };

        initCommunityData();
    }, [hasEntered]);
    
    const portfolioValue = useMemo(() => {
        return portfolio.holdings.reduce((acc, holding) => {
            const stonk = stonks.find(s => s.id === holding.stonkId);
            return acc + (stonk ? stonk.price * holding.shares : 0);
        }, 0);
    }, [portfolio.holdings, stonks]);

    const totalAssets = useMemo(() => portfolio.berryBalance + portfolioValue, [portfolio.berryBalance, portfolioValue]);
    
    useEffect(() => {
        const newProgress = [...bountyProgress];
        let changed = false;
        BOUNTIES_LIST.forEach(bountyDef => {
            const progress = newProgress.find(p => p.id === bountyDef.id);
            if (progress && !progress.isCompleted) {
                if (bountyDef.condition({ portfolio, totalAssets, hasTraded, hasVoted })) {
                    progress.isCompleted = true;
                    changed = true;
                }
            }
        });
        if (changed) {
            setBountyProgress(newProgress);
            localStorage.setItem('bountyProgress', JSON.stringify(newProgress));
        }
    }, [portfolio, totalAssets, hasTraded, hasVoted, bountyProgress]);


    const formatCurrency = (value: number): React.ReactNode => {
        const formattedValue = value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return (
            <span className="inline-flex items-center font-sans">
                <BeliIcon className="w-5 h-5 mr-1 -ml-1" /> {formattedValue}
            </span>
        );
    };

    const handleTrade = useCallback((stonkId: string, shares: number, type: 'BUY' | 'SELL') => {
        const stonk = stonks.find(s => s.id === stonkId);
        if (!stonk) return;

        const cost = stonk.price * shares;

        if (type === 'BUY') {
            const existingHolding = portfolio.holdings.find(h => h.stonkId === stonkId);
            const currentShares = existingHolding ? existingHolding.shares : 0;

            if (portfolio.berryBalance < cost) {
                alert("Insufficient funds!");
                return;
            }
            if (!existingHolding && portfolio.holdings.length >= MAX_DIFFERENT_STONKS) {
                alert(`Portfolio full! You cannot own more than ${MAX_DIFFERENT_STONKS} different Stonkx.`);
                return;
            }
            if (currentShares + shares > MAX_SHARES_PER_STONK) {
                alert(`Trade limit! You cannot own more than ${MAX_SHARES_PER_STONK} shares of this Stonk.`);
                return;
            }

            setPortfolio(prev => ({
                berryBalance: prev.berryBalance - cost,
                holdings: prev.holdings.find(h => h.stonkId === stonkId)
                    ? prev.holdings.map(h => h.stonkId === stonkId ? { ...h, shares: h.shares + shares } : h)
                    : [...prev.holdings, { stonkId, shares }],
            }));
        } else { // SELL
            const existingHolding = portfolio.holdings.find(h => h.stonkId === stonkId);
            if (!existingHolding || existingHolding.shares < shares) {
                alert("Insufficient shares!");
                return;
            }
            setPortfolio(prev => ({
                berryBalance: prev.berryBalance + cost,
                holdings: prev.holdings.map(h => h.stonkId === stonkId ? { ...h, shares: h.shares - shares } : h).filter(h => h.shares > 0),
            }));
        }
        if (!hasTraded) {
            setHasTraded(true);
            localStorage.setItem('hasTraded', 'true');
        }

        setLastTradedStonkId(stonkId);
        setTimeout(() => {
            setLastTradedStonkId(null);
        }, 1500);
    }, [stonks, portfolio, hasTraded]);
    
    const handleVote = (stonkId: string, vote: number) => {
        setStonks(prev => prev.map(s => s.id === stonkId ? {...s, vote: s.vote === vote ? undefined : vote} : s));
        if (!hasVoted) {
            setHasVoted(true);
            localStorage.setItem('hasVoted', 'true');
        }
    };

    const handleSimulateSettlement = async () => {
        setGamePhase(GamePhase.SETTLEMENT);
        
        const settledVotes = charactersInCurrentChapter
            .map(charStonk => {
                const fullStonkData = stonks.find(s => s.id === charStonk.id);
                return (fullStonkData && fullStonkData.vote) 
                    ? { stonk: fullStonkData, vote: fullStonkData.vote } 
                    : null;
            })
            .filter((v): v is { stonk: Stonk; vote: number; } => v !== null);

        setPreviousChapterVotingResults(settledVotes);
        
        const sentimentData = settledVotes.map(v => ({ stonkName: v.stonk.name, finalVote: v.vote }));
        const newSentimentReport = await generateMarketSentimentReport(sentimentData);
        setMarketSentimentReport(newSentimentReport);

        const newStonks = stonks.map(stonk => {
            const voteImpact = stonk.vote ? (stonk.vote / 100) * stonk.price : 0;
            const randomFactor = (Math.random() - 0.5) * (0.05 * stonk.price);
            const priceChange = voteImpact + randomFactor;
            const newPrice = Math.max(10, stonk.price + priceChange);

            const newPriceHistory = [...stonk.priceHistory.slice(1), { time: stonk.priceHistory.length + 1, price: newPrice }];
            return {
                ...stonk,
                price: newPrice,
                priceHistory: newPriceHistory,
                change: newPrice - stonk.price,
                changePercent: ((newPrice - stonk.price) / stonk.price) * 100,
                vote: undefined,
                votingOptions: generateVotingOptions(),
            };
        });
        setStonks(newStonks);

        setIsCommunityLoading(true);
        const { summary: newSummary, characters: newCharacterNames } = await generateChapterSummary(INITIAL_STONKS.map(s => s.name));
        setCurrentChapterSummary(newSummary);
        
        const newCharactersForVoting = newStonks.filter(s => newCharacterNames.includes(s.name));
        setCharactersInCurrentChapter(newCharactersForVoting);
        setIsCommunityLoading(false);

        setGamePhase(GamePhase.TRADING);
    };

    const handleClaimBonus = () => {
        setPortfolio(p => ({ ...p, berryBalance: p.berryBalance + DAILY_LOGIN_BONUS }));
        localStorage.setItem('lastLoginDate', getTodayDateString());
        setDailyBonusStatus('claimed');
    };
    
    const handleClaimBounty = (bountyId: string) => {
        const bountyDef = BOUNTIES_LIST.find(b => b.id === bountyId);
        const progress = bountyProgress.find(p => p.id === bountyId);
        if (bountyDef && progress && progress.isCompleted && !progress.claimed) {
            setPortfolio(p => ({ ...p, berryBalance: p.berryBalance + bountyDef.reward }));
            const newProgress = bountyProgress.map(p => p.id === bountyId ? { ...p, claimed: true } : p);
            setBountyProgress(newProgress);
            localStorage.setItem('bountyProgress', JSON.stringify(newProgress));
        }
    };
    
    const bountiesForDisplay = useMemo(() => {
        return BOUNTIES_LIST.map(bountyDef => {
            const progress = bountyProgress.find(p => p.id === bountyDef.id) || { id: bountyDef.id, isCompleted: false, claimed: false };
            return { ...bountyDef, ...progress };
        });
    }, [bountyProgress]);

    const hasClaimableRewards = useMemo(() => {
        if (dailyBonusStatus === 'available') return true;
        return bountiesForDisplay.some(b => b.isCompleted && !b.claimed);
    }, [dailyBonusStatus, bountiesForDisplay]);

    const renderView = () => {
        switch (view) {
            case AppView.PORTFOLIO:
                // Renamed route to Logbook, using LogbookView which includes bounties
                return <LogbookView 
                            bounties={bountiesForDisplay}
                            onClaim={handleClaimBounty}
                            dailyBonusStatus={dailyBonusStatus}
                            onClaimDailyBonus={handleClaimBonus}
                            dailyBonusAmount={DAILY_LOGIN_BONUS}
                            formatCurrency={formatCurrency}
                            stonks={stonks}
                            portfolio={portfolio}
                            favorites={favorites}
                            onToggleFavorite={handleToggleFavorite}
                            onTrade={handleTrade}
                            gamePhase={gamePhase}
                        />;
            case AppView.MARKET:
                return <MarketView 
                            stonks={stonks} 
                            portfolio={portfolio}
                            favorites={favorites}
                            onToggleFavorite={handleToggleFavorite}
                            onTrade={handleTrade}
                            formatCurrency={formatCurrency} 
                            gamePhase={gamePhase} 
                        />;
            case AppView.COMMUNITY:
                return <CommunityView 
                            leaderboard={leaderboard} 
                            formatCurrency={formatCurrency} 
                            gamePhase={gamePhase}
                            handleSimulateSettlement={handleSimulateSettlement}
                            charactersForVoting={charactersInCurrentChapter}
                            onVote={handleVote}
                            currentChapterSummary={currentChapterSummary}
                            isCommunityLoading={isCommunityLoading}
                            marketSentimentReport={marketSentimentReport}
                            previousChapterVotingResults={previousChapterVotingResults}
                        />;

            default:
                 return <MarketView 
                            stonks={stonks} 
                            portfolio={portfolio}
                            favorites={favorites}
                            onToggleFavorite={handleToggleFavorite}
                            onTrade={handleTrade}
                            formatCurrency={formatCurrency} 
                            gamePhase={gamePhase} 
                        />;
        }
    };
    
    const navItems = [
        { id: AppView.MARKET, label: 'Market', icon: ChartBarIcon },
        { id: AppView.COMMUNITY, label: 'Community', icon: TrendingUpIcon },
        // Expanded 'Logbook' to include Bounties/Rewards functionality
        { id: AppView.PORTFOLIO, label: 'Logbook', icon: CollectionIcon, hasNotification: hasClaimableRewards },
    ];

    if (!hasEntered) {
        return <WelcomeScreen onEnter={() => setHasEntered(true)} />;
    }

    return (
        <div className="min-h-screen p-0 flex flex-col max-w-4xl mx-auto">
            <header className="sticky top-0 z-50 text-ink-brown dark:text-parchment-light shadow-lg">
                <div className="rope-border" />
                <div className="bg-parchment-light dark:bg-sea-shallow p-2 sm:p-4">
                  <div className="flex items-center justify-between">
                      {/* Total Assets Box */}
                      <div className="flex flex-col items-center sm:items-start bg-parchment-dark dark:bg-sea-deep text-ink-brown dark:text-parchment-light px-3 py-1 rounded-lg shadow-inner border-2 border-ink-brown/20 dark:border-parchment-light/20 min-w-[90px] sm:min-w-[120px]">
                          <div className="text-[10px] sm:text-xs font-semibold opacity-80 font-serif">Total Assets</div>
                          <div className="text-sm sm:text-lg font-bold leading-tight font-sans">{formatCurrency(totalAssets)}</div>
                      </div>

                      {/* Center Logo & Title */}
                      <div className="flex flex-col items-center justify-center mx-2">
                          <CoinLogoIcon className="w-8 h-8 sm:w-10 sm:h-10 mb-1" />
                          <h1 className="text-lg sm:text-2xl font-black font-serif text-ink-brown dark:text-parchment-light leading-none text-center hidden sm:block">Stonkx Piece</h1>
                           <h1 className="text-lg font-black font-serif text-ink-brown dark:text-parchment-light leading-none text-center sm:hidden">Stonkx</h1>
                      </div>

                      {/* Cash Available Box */}
                      <div className="flex flex-col items-center sm:items-end bg-parchment-dark dark:bg-sea-deep text-ink-brown dark:text-parchment-light px-3 py-1 rounded-lg shadow-inner border-2 border-ink-brown/20 dark:border-parchment-light/20 min-w-[90px] sm:min-w-[120px]">
                          <div className="text-[10px] sm:text-xs font-semibold opacity-80 font-serif">Cash Available</div>
                          <div className="text-sm sm:text-lg font-bold leading-tight font-sans">{formatCurrency(portfolio.berryBalance)}</div>
                      </div>
                  </div>
                </div>
                <div className="rope-border" />
            </header>

            <main className="flex-grow pt-6 pb-24 px-4">
                {renderView()}
            </main>

            <footer className="fixed bottom-0 left-0 right-0 bg-parchment-light/90 dark:bg-sea-deep/90 backdrop-blur-sm border-t-2 border-ink-brown/10 dark:border-parchment-light/10 p-1 z-50">
                <nav className="flex justify-around items-start max-w-4xl mx-auto">
                    {navItems.map(item => (
                        <button 
                          key={item.id} 
                          onClick={() => setView(item.id)} 
                          className={`flex flex-col items-center space-y-1 pt-2 pb-1 rounded-lg transition-colors w-24 relative ${view === item.id ? 'text-ink-brown dark:text-parchment-light' : 'text-neutral-gray hover:text-ink-brown dark:hover:text-parchment-light'}`}
                        >
                            <div className="relative">
                                <item.icon className="w-7 h-7" />
                                {item.id === AppView.PORTFOLIO && hasClaimableRewards && (
                                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-bear-red rounded-full border-2 border-parchment-light dark:border-sea-deep"></div>
                                )}
                            </div>
                            <span className="text-xs font-bold font-serif">{item.label}</span>
                             {view === item.id && (
                                <div className="absolute bottom-0 h-1 w-full bottom-nav-rope"></div>
                            )}
                        </button>
                    ))}
                </nav>
            </footer>
        </div>
    );
};

export default App;