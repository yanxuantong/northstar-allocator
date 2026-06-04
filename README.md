# Northstar Allocator

Northstar Allocator is a read-only portfolio policy dashboard for turning raw holdings into decision context.

Most brokerage apps are good at showing price, market value, and account balances. This project explores a different layer: investor policy, concentration risk, liquidity buffers, scenario impact, and review triggers. The goal is to help a user understand whether a portfolio still fits their risk preferences and target allocation, not to place trades.

## What It Does

- Scores portfolio health from concentration and liquidity rules.
- Highlights the dominant risk driver instead of restating account value.
- Lets users tune policy limits such as single-position caps and cash floors.
- Runs simple drawdown scenarios for the largest holding.
- Surfaces a review queue for concentration, tax-lot review, and policy definition.
- Provides an assistant panel for future conversational workflows.
- Reads normalized demo portfolio data through a local `/api/robinhood/portfolio` endpoint.

## Privacy

This public repository uses demo data only. It does not include real brokerage account numbers, real holdings, real balances, screenshots, credentials, tokens, or transaction history.

The `data/robinhood-portfolio.json` file is a sanitized example of the normalized data shape. For local private use, keep real snapshots in `data/robinhood-portfolio.local.json`, which is ignored by Git.

## Run Locally

```bash
npm install
npm run dev
```

Open the local Vite URL printed by the dev server.

## Verify

```bash
npm run build
```

## Tech Stack

- React
- TypeScript
- Vite
- Lucide icons

## Data Boundary

The browser never connects directly to a brokerage account. In development, the local Vite endpoint returns a normalized cache. A private deployment can refresh that cache from a Robinhood MCP read flow, while keeping brokerage credentials and personal snapshots outside the public repository.

No trading, order review, order placement, or order cancellation is implemented.
