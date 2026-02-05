export interface PriceData {
  time: number;
  price: number;
}

export interface Stonk {
  id: string;
  name: string;
  price: number;
  priceHistory: PriceData[];
  logoUrl: string;
  change: number;
  changePercent: number;
  vote?: number;
  votingOptions?: number[];
}

export interface Holding {
  stonkId: string;
  shares: number;
}

export interface Portfolio {
  berryBalance: number;
  holdings: Holding[];
}

export interface LeaderboardEntry {
  username: string;
  initialValue: number;
  currentValue: number;
}

export enum GamePhase {
  TRADING = 'TRADING',
  SETTLEMENT = 'SETTLEMENT',
}

export enum AppView {
  PORTFOLIO = 'PORTFOLIO',
  MARKET = 'MARKET',
  COMMUNITY = 'COMMUNITY',
  REWARDS = 'REWARDS',
}

// Gamification Types
export interface BountyConditionContext {
  portfolio: Portfolio;
  totalAssets: number;
  hasTraded: boolean;
  hasVoted: boolean;
}

export interface Bounty {
  id: string;
  title: string;
  description: string;
  reward: number;
  condition: (context: BountyConditionContext) => boolean;
}

export interface BountyProgress {
  id: string;
  isCompleted: boolean;
  claimed: boolean;
}