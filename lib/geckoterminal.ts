// Client for GeckoTerminal's free public API.
// Docs: https://apiguide.geckoterminal.com/
// Network slug for Robinhood Chain confirmed via geckoterminal.com/robinhood/pools/...

const BASE = "https://api.geckoterminal.com/api/v2";

export type GtPool = {
  id: string;
  attributes: {
    address: string;
    name: string;
    base_token_price_usd: string;
    quote_token_price_usd: string;
    pool_created_at: string;
    fdv_usd: string | null;
    market_cap_usd: string | null;
    reserve_in_usd: string; // liquidity
    price_change_percentage: Record<string, string>;
    transactions: Record<string, { buys: number; sells: number; buyers?: number; sellers?: number }>;
    volume_usd: Record<string, string>;
  };
  relationships?: {
    dex?: { data?: { id: string } };
    base_token?: { data?: { id: string } };
    quote_token?: { data?: { id: string } };
  };
};

export type GtToken = {
  id: string;
  attributes: {
    address: string;
    name: string;
    symbol: string;
    image_url: string | null;
    coingecko_coin_id: string | null;
  };
};

async function safeJson(url: string) {
  const res = await fetch(url, { headers: { Accept: "application/json" }, next: { revalidate: 15 } });
  if (!res.ok) throw new Error(`GeckoTerminal request failed (${res.status}): ${url}`);
  return res.json();
}

/** All pools trading a given token on a network, sorted by GT's default (usually liquidity-weighted). */
export async function fetchTokenPools(network: string, tokenAddress: string): Promise<{ pools: GtPool[]; tokens: GtToken[] }> {
  const data = await safeJson(
    `${BASE}/networks/${network}/tokens/${tokenAddress}/pools?include=base_token,quote_token,dex`
  );
  return {
    pools: data.data ?? [],
    tokens: (data.included ?? []).filter((i: { type: string }) => i.type === "token"),
  };
}

/** Token metadata (name, symbol, logo) — useful for pulling the real token icon. */
export async function fetchTokenInfo(network: string, tokenAddress: string): Promise<GtToken | null> {
  try {
    const data = await safeJson(`${BASE}/networks/${network}/tokens/${tokenAddress}/info`);
    return data.data ?? null;
  } catch {
    return null;
  }
}

export function pickDeepestPool(pools: GtPool[]): GtPool | null {
  if (!pools.length) return null;
  return [...pools].sort(
    (a, b) => Number(b.attributes.reserve_in_usd ?? 0) - Number(a.attributes.reserve_in_usd ?? 0)
  )[0];
}
