export type Holding = {
  ticker: string;
  name: string;
  quantity: number;
  price: number;
  averageCost: number;
  marketValue: number;
  assetClass: 'Equity' | 'Cash';
  sector: string;
  theme: string;
};

export type DataSource = {
  provider: 'Robinhood MCP' | 'Snapshot fallback';
  accountLabel: string;
  mode: 'live' | 'fallback';
  fetchedAt: string;
  quoteAsOf?: string;
};

export type PortfolioSnapshot = {
  asOf: string;
  holdings: Holding[];
  portfolioTotal: number;
  cashValue: number;
  dataSource: DataSource;
};

export type PortfolioPolicy = {
  singleStockCap: number;
  cashFloor: number;
  reviewDrawdown: number;
  rebalanceTarget: number;
};

export const asOf = '2026-06-03 20:57 UTC';

export const holdings: Holding[] = [
  {
    ticker: 'DEMO',
    name: 'Demo Growth Co.',
    quantity: 120,
    price: 156.25,
    averageCost: 121.4,
    marketValue: 18750,
    assetClass: 'Equity',
    sector: 'Technology',
    theme: 'High-conviction growth',
  },
];

export const portfolioTotal = 31250;

export const cashValue = portfolioTotal - holdings.reduce((total, item) => total + item.marketValue, 0);

export const fallbackPortfolioSnapshot: PortfolioSnapshot = {
  asOf,
  holdings,
  portfolioTotal,
  cashValue,
  dataSource: {
    provider: 'Snapshot fallback',
    accountLabel: 'Demo brokerage account',
    mode: 'fallback',
    fetchedAt: asOf,
    quoteAsOf: asOf,
  },
};

export const startingPolicy: PortfolioPolicy = {
  singleStockCap: 40,
  cashFloor: 12,
  reviewDrawdown: 10,
  rebalanceTarget: 40,
};

export const scenarioMoves = [-10, -20, -30];
