import React, { useState, useEffect, useMemo } from 'react';
// FIX: Import GamePhase as a value for runtime access, and other types as type-only.
import { GamePhase } from '../types';
import type { Stonk, Portfolio } from '../types';
import Chart from './Chart';
// FIX: Add missing BountySilhouetteIcon import.
import { XIcon, InformationCircleIcon, ArrowUpIcon, ArrowDownIcon, BountySilhouetteIcon } from './icons';
import { generateAnalystReport } from '../services/geminiService';
import { MAX_SHARES_PER_STONK } from '../constants';

interface StonkDetailModalProps {
  stonk: Stonk | null;
  portfolio: Portfolio;
  onClose: () => void;
  formatCurrency: (value: number) => React.ReactNode;
  onTrade: (stonkId: string, shares: number, type: 'BUY' | 'SELL') => void;
  gamePhase: GamePhase;
}

const TradeControl: React.FC<{
  type: 'BUY' | 'SELL';
  amount: number;
  setAmount: (amount: number) => void;
  maxAmount: number;
  onConfirm: () => void;
}> = ({ type, amount, setAmount, maxAmount, onConfirm }) => {
  const handleAmountChange = (delta: number) => {
    const newAmount = amount + delta;
    if (newAmount >= 0 && newAmount <= maxAmount) {
      setAmount(newAmount);
    }
  };

  const isBuy = type === 'BUY';
  const buttonColorClass = isBuy ? 'bg-bull-green' : 'bg-bear-red';
  const buttonHoverColorClass = isBuy ? 'hover:bg-bull-green/80' : 'hover:bg-bear-red/80';
  const isDisabled = amount === 0;

  return (
    <div className="flex items-center space-x-2 font-sans">
      <button onClick={() => handleAmountChange(-1)} disabled={amount <= 0} className="w-8 h-8 bg-ink-brown/20 dark:bg-parchment-light/10 rounded-md text-lg font-bold disabled:opacity-50 flex items-center justify-center transition-opacity">-</button>
      <span className="text-lg font-bold text-ink-brown dark:text-parchment-light w-10 text-center" aria-live="polite">{amount}</span>
      <button onClick={() => handleAmountChange(1)} disabled={amount >= maxAmount} className="w-8 h-8 bg-ink-brown/20 dark:bg-parchment-light/10 rounded-md text-lg font-bold disabled:opacity-50 flex items-center justify-center transition-opacity">+</button>
      <button
        onClick={onConfirm}
        disabled={isDisabled}
        className={`flex-1 py-1.5 rounded-md text-sm font-bold text-parchment-light shadow-sm transition-colors disabled:bg-ink-brown/20 dark:disabled:bg-parchment-light/20 disabled:text-ink-brown/50 dark:disabled:text-parchment-light/50 disabled:cursor-not-allowed ${buttonColorClass} ${!isDisabled ? buttonHoverColorClass : ''}`}
      >
        {type}
      </button>
    </div>
  );
};

const StonkDetailModal: React.FC<StonkDetailModalProps> = ({ stonk, portfolio, onClose, formatCurrency, onTrade, gamePhase }) => {
    const [report, setReport] = useState<string | null>(null);
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [buyAmount, setBuyAmount] = useState(0);
    const [sellAmount, setSellAmount] = useState(0);

    useEffect(() => {
        if (stonk) {
            setIsLoadingReport(true);
            setReport(null);
            setBuyAmount(0);
            setSellAmount(0);
            generateAnalystReport(stonk.name).then(res => {
                setReport(res);
                setIsLoadingReport(false);
            });
        }
    }, [stonk]);

    const holding = useMemo(() => stonk ? portfolio.holdings.find(h => h.stonkId === stonk.id) : undefined, [portfolio.holdings, stonk]);
    const currentShares = holding?.shares || 0;

    const maxBuy = useMemo(() => {
        if (!stonk || stonk.price === 0) return 0;
        const maxByBalance = Math.floor(portfolio.berryBalance / stonk.price);
        const maxByShareLimit = MAX_SHARES_PER_STONK - currentShares;
        return Math.min(maxByBalance, maxByShareLimit);
    }, [portfolio.berryBalance, stonk, currentShares]);

    const maxSell = currentShares;

    const handleTradeConfirm = (amount: number, type: 'BUY' | 'SELL') => {
        if (!stonk) return;
        onTrade(stonk.id, amount, type);
        if (type === 'BUY') setBuyAmount(0);
        if (type === 'SELL') setSellAmount(0);
    };
    
    if (!stonk) return null;

    return (
        <div 
            className="fixed inset-0 bg-sea-deep/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity duration-300 animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="bg-parchment-light dark:bg-sea-shallow rounded-lg border-2 border-ink-brown/30 dark:border-parchment-light/30 w-full max-w-lg p-6 space-y-4 relative shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-ink-brown/60 dark:text-parchment-light/60 hover:text-ink-brown dark:hover:text-parchment-light transition-colors z-10">
                    <XIcon className="w-6 h-6" />
                </button>

                {/* Header */}
                <div className="flex items-center space-x-4 pr-8">
                    <div className="w-16 h-16 rounded-full flex-shrink-0 bg-parchment-dark dark:bg-sea-deep border-4 border-ink-brown/80 dark:border-parchment-light/80 flex items-center justify-center shadow-inner">
                      <BountySilhouetteIcon className="w-10 h-10 text-ink-brown/70 dark:text-parchment-light/70" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold font-serif text-ink-brown dark:text-parchment-light">{stonk.name} ({stonk.id})</h2>
                        <div className="flex items-center space-x-4 mt-1">
                             <div className="font-semibold text-ink-brown dark:text-parchment-light text-lg">{formatCurrency(stonk.price)}</div>
                             <div className={`text-sm font-semibold flex items-center ${stonk.change >= 0 ? 'text-bull-green' : 'text-bear-red'}`}>
                                {stonk.change >= 0 ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />}
                                {stonk.change.toFixed(2)} ({stonk.changePercent.toFixed(2)}%)
                            </div>
                        </div>
                    </div>
                </div>
                
                 {/* Chart */}
                 <div className="h-16 -mx-2">
                    <Chart data={stonk.priceHistory} color={stonk.change >= 0 ? '#10B981' : '#EF4444'} />
                </div>


                {/* Trade Controls */}
                 <div className="pt-4 border-t-2 border-dashed border-ink-brown/20 dark:border-parchment-light/20">
                    {gamePhase === GamePhase.TRADING ? (
                        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                            <div className="flex-1 space-y-1">
                                <div className="flex justify-between items-baseline px-1">
                                    <h4 className="text-sm font-semibold text-ink-brown/70 dark:text-parchment-light/70">Buy</h4>
                                    <span className="text-xs text-ink-brown/70 dark:text-parchment-light/70">Max: {maxBuy}</span>
                                </div>
                                <TradeControl
                                    type="BUY"
                                    amount={buyAmount}
                                    setAmount={setBuyAmount}
                                    maxAmount={maxBuy}
                                    onConfirm={() => handleTradeConfirm(buyAmount, 'BUY')}
                                />
                            </div>
                             <div className="flex-1 space-y-1">
                                 <div className="flex justify-between items-baseline px-1">
                                    <h4 className="text-sm font-semibold text-ink-brown/70 dark:text-parchment-light/70">Sell</h4>
                                    <span className="text-xs text-ink-brown/70 dark:text-parchment-light/70">Have: {maxSell}</span>
                                 </div>
                                <TradeControl
                                    type="SELL"
                                    amount={sellAmount}
                                    setAmount={setSellAmount}
                                    maxAmount={maxSell}
                                    onConfirm={() => handleTradeConfirm(sellAmount, 'SELL')}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="text-center h-full flex items-center justify-center py-5 bg-parchment-dark dark:bg-sea-deep rounded-md text-ocean-blue font-semibold text-sm">
                            Market is settling... Trading is closed.
                        </div>
                    )}
                </div>

                {/* Analyst Report */}
                <div>
                    <h3 className="text-lg font-bold font-serif text-ink-brown dark:text-parchment-light mb-2 flex items-center">
                       <InformationCircleIcon className="w-5 h-5 mr-2 text-ocean-blue" />
                       Fandom Analyst Report
                    </h3>
                    <div className="p-3 bg-parchment-dark dark:bg-sea-deep rounded-md text-sm text-ink-brown dark:text-parchment-light h-28 overflow-y-auto border-2 border-ink-brown/10 dark:border-parchment-light/10 shadow-inner">
                        {isLoadingReport && <p className="text-ink-brown/70 dark:text-parchment-light/70 italic">Generating report from our top analysts...</p>}
                        {report && <p className="leading-relaxed">{report}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StonkDetailModal;