# 🌇 Senja Scout — Radar Long-Tail Solana

**Track: Analytics, Data & Media** — Long Tail Hackathon (CoinGecko API × Superteam), built 14 Dec 2026 during the hackathon window.

Long-tail Solana tokens die quietly: volume dries up, price drifts 99% below ATH, and holders find out last. Senja Scout turns CoinGecko market data into a transparent health score (0–100) for the top 50 Solana-ecosystem tokens, shows the exact signals behind every score, and cross-checks any Solana wallet onchain (SOL balance, SPL holdings, concentration) via Solana JSON-RPC.

## Run it (zero dependencies, Node ≥ 18)

```bash
node cli.mjs                       # ranked health report in your terminal
node cli.mjs <solanaWalletAddress> # + onchain wallet snapshot
node server.mjs                    # dashboard → http://localhost:8787
node --test                        # scoring unit tests
```

No API key is required (CoinGecko public API). For higher limits, copy `.env.example` to `.env` and add a CoinGecko Demo/Analyst key — the app switches to the Pro base URL automatically. Never commit real keys.

## Screenshots

![CLI live report](docs/screenshot-1.png)
![Dashboard](docs/screenshot-3.png)
![Scoring rules](docs/screenshot-4.png)

Demo video: `docs/senja-scout-demo.mp4` (72s)

## How the score works (no black box)

Every point comes from a named CoinGecko field, and the UI/CLI prints the signals:

- **Turnover** (24h volume ÷ market cap): thin turnover = fragile liquidity.
- **Market-cap tier**: micro-caps carry delisting/manipulation risk.
- **Momentum**: extreme 24h moves and 7d downtrends are penalised; aligned uptrends rewarded.
- **Distance from ATH**: >95% below ATH flags near-dead tokens.

Grades: `SEHAT` ≥75 · `WASPADA` ≥60 · `RISIKO` ≥45 · `HINDARI` <45.

## How CoinGecko API is used

Core data source: `GET /coins/markets?category=solana-ecosystem` (price, market cap, volume, 24h/7d change, ATH distance) drives every score; `GET /search/trending` is available in the data layer. Data attributed in UI and CLI output.

## How Solana is used

Live Solana mainnet JSON-RPC: `getBalance`, `getTokenAccountsByOwner` (SPL holdings + concentration warning), `getSlot` for freshness proof. Read-only — no signing, no funds at risk.

## Honest limits

Scores are heuristics over public market data, not financial advice and not a safety guarantee. Concentration uses token unit counts, not USD value. Public CoinGecko rate limits apply without a key.
