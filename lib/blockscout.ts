// Client for Robinhood Chain's Blockscout explorer API (v2, public, no key).
// Docs pattern: https://robinhoodchain.blockscout.com/api-docs

const BASE = "https://robinhoodchain.blockscout.com/api/v2";

export type TokenHolder = {
  address: { hash: string; ens_domain_name?: string | null };
  value: string; // raw token amount, needs decimals adjustment
};

export type TokenTransfer = {
  from: { hash: string };
  to: { hash: string };
  total: { value: string; decimals: string };
  timestamp: string;
  tx_hash: string;
};

async function safeJson(url: string) {
  const res = await fetch(url, { next: { revalidate: 30 } });
  if (!res.ok) throw new Error(`Blockscout request failed (${res.status}): ${url}`);
  return res.json();
}

export async function fetchTopHolders(tokenAddress: string, limit = 25): Promise<TokenHolder[]> {
  // Blockscout v2 doesn't accept a `limit` query param — it returns a fixed
  // page size (50) and uses next_page_params for pagination. We just slice.
  const data = await safeJson(`${BASE}/tokens/${tokenAddress}/holders`);
  return (data.items ?? []).slice(0, limit);
}

export async function fetchRecentTransfers(tokenAddress: string, limit = 100): Promise<TokenTransfer[]> {
  const data = await safeJson(`${BASE}/tokens/${tokenAddress}/transfers`);
  return (data.items ?? []).slice(0, limit);
}

/** Aggregate raw transfers into a leaderboard of most active wallets by volume,
 * flagging wallets that have only ever received (never sent) as "diamond hands". */
export function buildLeaderboard(transfers: TokenTransfer[], decimals = 18) {
  const totals = new Map<string, { address: string; volume: number; txCount: number; sent: number; received: number }>();

  for (const t of transfers) {
    const amount = Number(t.total.value) / 10 ** Number(t.total.decimals || decimals);

    const from = totals.get(t.from.hash) ?? { address: t.from.hash, volume: 0, txCount: 0, sent: 0, received: 0 };
    from.volume += amount;
    from.txCount += 1;
    from.sent += amount;
    totals.set(t.from.hash, from);

    const to = totals.get(t.to.hash) ?? { address: t.to.hash, volume: 0, txCount: 0, sent: 0, received: 0 };
    to.volume += amount;
    to.txCount += 1;
    to.received += amount;
    totals.set(t.to.hash, to);
  }

  return [...totals.values()]
    .map((w) => ({ ...w, diamondHands: w.received > 0 && w.sent === 0 }))
    .sort((a, b) => b.volume - a.volume);
}
