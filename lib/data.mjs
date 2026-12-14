// Data layer: CoinGecko (market data) + Solana JSON-RPC (onchain wallet).
// Works with no key on CoinGecko's public API; set COINGECKO_API_KEY to use
// a Demo/Analyst key for higher limits. Keys are never committed.

const CG_PUBLIC = "https://api.coingecko.com/api/v3";
const CG_PRO = "https://pro-api.coingecko.com/api/v3";
export const SOLANA_RPC = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

async function cg(path) {
  const key = process.env.COINGECKO_API_KEY;
  const base = key ? CG_PRO : CG_PUBLIC;
  const headers = key ? { "x-cg-pro-api-key": key } : {};
  const res = await fetch(`${base}${path}`, { headers });
  if (!res.ok) throw new Error(`CoinGecko ${res.status} for ${path}`);
  return res.json();
}

export async function solanaEcosystemMarkets(perPage = 50) {
  return cg(`/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=${perPage}&page=1&price_change_percentage=24h,7d`);
}

export async function trending() {
  const data = await cg(`/search/trending`);
  return (data.coins || []).map((c) => c.item);
}

async function rpc(method, params) {
  const res = await fetch(SOLANA_RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`Solana RPC ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(`Solana RPC: ${data.error.message}`);
  return data.result;
}

const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

export async function walletSnapshot(address) {
  const [balance, tokens, slot] = await Promise.all([
    rpc("getBalance", [address]),
    rpc("getTokenAccountsByOwner", [address, { programId: TOKEN_PROGRAM }, { encoding: "jsonParsed" }]),
    rpc("getSlot", []),
  ]);
  return {
    address,
    sol: (balance?.value ?? 0) / 1e9,
    tokenAccounts: tokens?.value ?? [],
    slot,
  };
}
