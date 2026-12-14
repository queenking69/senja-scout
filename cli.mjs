#!/usr/bin/env node
// Senja Scout CLI — `node cli.mjs [walletAddress]`
import { solanaEcosystemMarkets, walletSnapshot } from "./lib/data.mjs";
import { rankCoins, concentration } from "./lib/score.mjs";

const wallet = process.argv[2];

const coins = rankCoins(await solanaEcosystemMarkets(50));
console.log("🌇 SENJA SCOUT — radar long-tail Solana (data: CoinGecko)\n");
console.log("Paling sehat:");
for (const c of coins.slice(0, 8)) {
  console.log(`  ${String(c.scout.score).padStart(3)} ${c.scout.grade.padEnd(8)} ${c.symbol.toUpperCase().padEnd(10)} $${c.current_price}  24h ${(c.price_change_percentage_24h ?? 0).toFixed(1)}%`);
  console.log(`      ${c.scout.signals[0] || ""}`);
}
console.log("\nPaling berisiko:");
for (const c of coins.slice(-5).reverse()) {
  console.log(`  ${String(c.scout.score).padStart(3)} ${c.scout.grade.padEnd(8)} ${c.symbol.toUpperCase().padEnd(10)} $${c.current_price}  24h ${(c.price_change_percentage_24h ?? 0).toFixed(1)}%`);
  console.log(`      ${c.scout.signals[0] || ""}`);
}

if (wallet) {
  const snap = await walletSnapshot(wallet);
  const conc = concentration(snap.tokenAccounts);
  console.log(`\n👛 Wallet ${wallet}`);
  console.log(`  SOL: ${snap.sol.toFixed(4)} · token SPL: ${conc.holdings} · slot ${snap.slot}`);
  console.log(`  ${conc.note}`);
}
console.log("\nBukan saran finansial. Skor = sinyal transparan dari data CoinGecko, bukan jaminan.");
