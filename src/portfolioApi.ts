import type { PortfolioSnapshot } from './portfolioData';

export async function fetchRobinhoodPortfolio(): Promise<PortfolioSnapshot> {
  const response = await fetch('/api/robinhood/portfolio', {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Robinhood refresh failed with HTTP ${response.status}`);
  }

  return response.json() as Promise<PortfolioSnapshot>;
}
