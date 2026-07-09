// Thin client around the public DexScreener API (no key required).
// Docs: https://docs.dexscreener.com/api/reference

export type DexPair = {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { address: string; name: string; symbol: string };
  priceNative: string;
  priceUsd: string;
  txns: Record<string, { buys: number; sells: number }>;
  volume: Record<string, number>;
  priceChange: Record<string, number>;
  liquidity?: { usd: number; base: number; quote: number };
  fdv?: number;
  marketCap?: number;
  pairCreatedAt?: number;
  info?: {
    imageUrl?: string;
    websites?: { url: string }[];
    socials?: { platform: string; handle: string }[];
  };
};

const BASE = "https://api.dexscreener.com";

/**
 * Search for pairs by token symbol/name. Used to find the correct
 * $HOODIE pair address on Robinhood Chain the first time you configure
 * the app — after that, prefer fetchPairsByAddress with a pinned address.
 */
export async function searchPairs(query: string): Promise<DexPair[]> {
  const res = await fetch(`${BASE}/latest/dex/search?q=${encodeURIComponent(query)}`, {
    next: { revalidate: 15 },
  });
  if (!res.ok) throw new Error(`DexScreener search failed: ${res.status}`);
  const data = await res.json();
  return data.pairs ?? [];
}

/**
 * Fetch specific pairs by chain + pair address. This is what you should
 * use in production once you've pinned the real $HOODIE pair(s) — it's
 * more reliable than free-text search.
 */
export async function fetchPairsByAddress(chainId: string, pairAddresses: string[]): Promise<DexPair[]> {
  const res = await fetch(`${BASE}/latest/dex/pairs/${chainId}/${pairAddresses.join(",")}`, {
    next: { revalidate: 15 },
  });
  if (!res.ok) throw new Error(`DexScreener pairs fetch failed: ${res.status}`);
  const data = await res.json();
  return data.pairs ?? [];
}

/** Fetch all pairs for a given token contract address across chains/DEXs. */
export async function fetchPairsByToken(chainId: string, tokenAddress: string): Promise<DexPair[]> {
  const res = await fetch(`${BASE}/tokens/v1/${chainId}/${tokenAddress}`, {
    next: { revalidate: 15 },
  });
  if (!res.ok) throw new Error(`DexScreener token fetch failed: ${res.status}`);
  return res.json();
}

/** Pick the pair with the deepest liquidity — the most representative price. */
export function pickPrimaryPair(pairs: DexPair[]): DexPair | null {
  if (!pairs.length) return null;
  return [...pairs].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
}
