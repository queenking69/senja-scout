// Senja Scout scoring: transparent, explainable risk signals for long-tail
// Solana-ecosystem tokens. Every point is traceable to a CoinGecko field.

export function clamp(n, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, n));
}

/**
 * Score one CoinGecko /coins/markets row.
 * Returns { score 0..100 (higher = healthier), grade, signals[] }.
 */
export function scoreCoin(c) {
  const signals = [];
  let score = 50;

  const mcap = c.market_cap ?? 0;
  const vol = c.total_volume ?? 0;
  const turnover = mcap > 0 ? vol / mcap : 0;
  if (turnover >= 0.25) { score += 14; signals.push(`Turnover sehat ${(turnover * 100).toFixed(0)}% dari market cap`); }
  else if (turnover >= 0.08) { score += 7; signals.push(`Turnover cukup ${(turnover * 100).toFixed(0)}%`); }
  else if (turnover > 0) { score -= 10; signals.push(`Turnover tipis ${(turnover * 100).toFixed(1)}% — likuiditas rapuh`); }
  else { score -= 16; signals.push("Tidak ada volume 24 jam tercatat"); }

  if (mcap >= 500_000_000) { score += 12; signals.push("Market cap besar (>$500jt)"); }
  else if (mcap >= 50_000_000) { score += 7; signals.push("Market cap menengah (>$50jt)"); }
  else if (mcap >= 5_000_000) { score += 0; signals.push("Market cap kecil (>$5jt) — long-tail sejati"); }
  else { score -= 12; signals.push("Market cap mikro (<$5jt) — risiko delisting/manipulasi"); }

  const d24 = c.price_change_percentage_24h ?? 0;
  const d7 = c.price_change_percentage_7d_in_currency ?? null;
  if (Math.abs(d24) > 40) { score -= 12; signals.push(`Gerak 24 jam ekstrem ${d24.toFixed(0)}% — jangan kejar`); }
  else if (d24 > 5) { score += 5; signals.push(`Momentum 24 jam positif ${d24.toFixed(1)}%`); }
  else if (d24 < -15) { score -= 8; signals.push(`Jatuh ${d24.toFixed(1)}% dalam 24 jam`); }
  if (d7 !== null && d7 > 0 && d24 > 0) { score += 4; signals.push("Tren 7 hari dan 24 jam searah naik"); }
  if (d7 !== null && d7 < -30) { score -= 6; signals.push(`Tren 7 hari turun ${d7.toFixed(0)}%`); }

  const athDrop = c.ath_change_percentage ?? null;
  if (athDrop !== null && athDrop < -95) { score -= 8; signals.push(`${Math.abs(athDrop).toFixed(0)}% di bawah ATH — hampir mati`); }
  else if (athDrop !== null && athDrop > -30) { score += 5; signals.push("Masih dekat ATH (kuat)"); }

  score = Math.round(clamp(score));
  const grade = score >= 75 ? "SEHAT" : score >= 60 ? "WASPADA" : score >= 45 ? "RISIKO" : "HINDARI";
  return { score, grade, signals, turnover };
}

export function rankCoins(coins) {
  return coins
    .map((c) => ({ ...c, scout: scoreCoin(c) }))
    .sort((a, b) => b.scout.score - a.scout.score);
}

/** Concentration check for a Solana wallet's token accounts. */
export function concentration(tokenAccounts) {
  const amounts = tokenAccounts
    .map((a) => Number(a?.account?.data?.parsed?.info?.tokenAmount?.uiAmount ?? 0))
    .filter((n) => n > 0)
    .sort((a, b) => b - a);
  const total = amounts.reduce((s, n) => s + n, 0);
  if (!total) return { holdings: 0, topShare: 0, note: "Tidak ada token SPL bernilai di wallet ini." };
  const topShare = amounts[0] / total;
  const note = topShare > 0.8
    ? "Sangat terkonsentrasi: satu token >80% isi wallet (berdasarkan jumlah unit, bukan nilai USD)."
    : topShare > 0.5
      ? "Terkonsentrasi: token terbesar >50% unit wallet."
      : "Penyebaran unit cukup merata.";
  return { holdings: amounts.length, topShare, note };
}
