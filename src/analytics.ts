import type { Holding, PortfolioPolicy } from './portfolioData';

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrencyPrecise(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, digits = 1) {
  return `${value.toFixed(digits)}%`;
}

export function holdingWeight(holding: Holding, total: number) {
  return total > 0 ? (holding.marketValue / total) * 100 : 0;
}

export function unrealizedGain(holding: Holding) {
  return (holding.price - holding.averageCost) * holding.quantity;
}

export function portfolioHealthScore(topWeight: number, cashWeight: number, policy: PortfolioPolicy) {
  let score = 100;
  if (topWeight > policy.singleStockCap) score -= Math.min(35, (topWeight - policy.singleStockCap) * 1.2);
  if (cashWeight < policy.cashFloor) score -= Math.min(18, (policy.cashFloor - cashWeight) * 1.1);
  if (topWeight > 55) score -= 10;
  return Math.max(0, Math.round(score));
}

export function statusForScore(score: number) {
  if (score >= 85) return 'Balanced';
  if (score >= 70) return 'Watch';
  if (score >= 55) return 'Review';
  return 'Action needed';
}

export function scenarioLoss(holdings: Holding[], move: number, portfolioTotal: number) {
  const equityValue = holdings.reduce((total, holding) => total + holding.marketValue, 0);
  const loss = equityValue * (move / 100);
  return {
    move,
    loss,
    endingValue: portfolioTotal + loss,
    portfolioImpact: (loss / portfolioTotal) * 100,
  };
}
