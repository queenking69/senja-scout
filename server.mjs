#!/usr/bin/env node
// Zero-dependency server: dashboard + JSON API. `node server.mjs` → :8787
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { solanaEcosystemMarkets, walletSnapshot } from "./lib/data.mjs";
import { rankCoins, concentration } from "./lib/score.mjs";

const PORT = process.env.PORT || 8787;
let cache = { at: 0, data: null };

async function markets() {
  if (Date.now() - cache.at < 120_000 && cache.data) return cache.data;
  const data = rankCoins(await solanaEcosystemMarkets(50));
  cache = { at: Date.now(), data };
  return data;
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/api/markets") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify(await markets()));
    }
    if (url.pathname === "/api/wallet") {
      const address = url.searchParams.get("address") || "";
      if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) {
        res.writeHead(400, { "content-type": "application/json" });
        return res.end(JSON.stringify({ error: "Alamat Solana tidak valid" }));
      }
      const snap = await walletSnapshot(address);
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ...snap, tokenAccounts: undefined, concentration: concentration(snap.tokenAccounts) }));
    }
    const html = await readFile(new URL("./public/index.html", import.meta.url));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  } catch (e) {
    res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(e.message || e) }));
  }
}).listen(PORT, () => console.log(`Senja Scout → http://localhost:${PORT}`));
