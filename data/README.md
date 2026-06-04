# Portfolio Data Cache

`robinhood-portfolio.json` is a sanitized demo snapshot used by the public app.

For private local use, create `robinhood-portfolio.local.json` with the same shape. The Vite dev endpoint reads the local file first and falls back to the committed demo file.

Do not commit real brokerage account numbers, holdings, balances, tax lots, transaction history, or screenshots.
