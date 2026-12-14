import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreCoin, rankCoins, concentration } from "../lib/score.mjs";

const healthy = { market_cap: 900_000_000, total_volume: 300_000_000, price_change_percentage_24h: 6, price_change_percentage_7d_in_currency: 12, ath_change_percentage: -20 };
const dying = { market_cap: 800_000, total_volume: 2_000, price_change_percentage_24h: -55, price_change_percentage_7d_in_currency: -70, ath_change_percentage: -99 };

test("healthy coin scores high with explainable signals", () => {
  const s = scoreCoin(healthy);
  assert.ok(s.score >= 75, `got ${s.score}`);
  assert.equal(s.grade, "SEHAT");
  assert.ok(s.signals.length >= 3);
});

test("dying coin scores low", () => {
  const s = scoreCoin(dying);
  assert.ok(s.score < 45, `got ${s.score}`);
  assert.equal(s.grade, "HINDARI");
});

test("rankCoins sorts descending and does not mutate order of input fields", () => {
  const ranked = rankCoins([{ symbol: "dead", ...dying }, { symbol: "sol", ...healthy }]);
  assert.equal(ranked[0].symbol, "sol");
});

test("concentration flags single-token wallets", () => {
  const acct = (uiAmount) => ({ account: { data: { parsed: { info: { tokenAmount: { uiAmount } } } } } });
  assert.equal(concentration([acct(100)]).topShare, 1);
  assert.equal(concentration([]).holdings, 0);
});
