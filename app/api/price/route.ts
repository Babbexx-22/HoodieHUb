import { NextResponse } from "next/server";
import { fetchTokenPools, fetchTokenInfo, pickDeepestPool } from "@/lib/geckoterminal";
import { fetchPairsByToken, searchPairs, pickPrimaryPair } from "@/lib/dexscreener";
import { TOKEN_CONFIG } from "@/lib/config";

export async function GET() {
  // Primary source: GeckoTerminal — more reliable liquidity/reserve data
  // for pools on newer chains than DexScreener's aggregation.
  try {
    const { pools, tokens } = await fetchTokenPools(TOKEN_CONFIG.geckoTerminalNetwork, TOKEN_CONFIG.tokenAddress);
    const primary = pickDeepestPool(pools);

    if (primary) {
      const info = await fetchTokenInfo(TOKEN_CONFIG.geckoTerminalNetwork, TOKEN_CONFIG.tokenAddress);
      const a = primary.attributes;

      return NextResponse.json({
        source: "geckoterminal",
        primary: {
          priceUsd: a.base_token_price_usd,
          marketCap: a.market_cap_usd ? Number(a.market_cap_usd) : null,
          fdv: a.fdv_usd ? Number(a.fdv_usd) : null,
          liquidityUsd: Number(a.reserve_in_usd ?? 0),
          volume24h: Number(a.volume_usd?.h24 ?? 0),
          priceChange24h: Number(a.price_change_percentage?.h24 ?? 0),
          buys24h: a.transactions?.h24?.buys ?? 0,
          sells24h: a.transactions?.h24?.sells ?? 0,
          poolName: a.name,
          poolAddress: a.address,
          url: `https://www.geckoterminal.com/${TOKEN_CONFIG.geckoTerminalNetwork}/pools/${a.address}`,
          imageUrl: info?.attributes.image_url ?? null,
          symbol: info?.attributes.symbol ?? TOKEN_CONFIG.symbol,
        },
        allPools: pools.map((p) => ({
          name: p.attributes.name,
          address: p.attributes.address,
          liquidityUsd: Number(p.attributes.reserve_in_usd ?? 0),
          dex: p.relationships?.dex?.data?.id ?? "unknown",
        })),
        tokens,
        fetchedAt: Date.now(),
      });
    }
  } catch {
    // fall through to DexScreener
  }

  // Fallback: DexScreener, in case GeckoTerminal hasn't indexed a pool yet.
  try {
    let pairs;
    if (TOKEN_CONFIG.tokenAddress) {
      pairs = await fetchPairsByToken(TOKEN_CONFIG.chainId, TOKEN_CONFIG.tokenAddress);
    } else {
      const results = await searchPairs(TOKEN_CONFIG.searchQuery);
      pairs = results.filter((p) => p.baseToken.symbol.toUpperCase() === TOKEN_CONFIG.symbol.toUpperCase());
    }
    const primary = pickPrimaryPair(pairs);
    if (!primary) throw new Error("No pairs found on GeckoTerminal or DexScreener");

    return NextResponse.json({
      source: "dexscreener",
      primary: {
        priceUsd: primary.priceUsd,
        marketCap: primary.marketCap ?? null,
        fdv: primary.fdv ?? null,
        liquidityUsd: primary.liquidity?.usd ?? 0,
        volume24h: primary.volume?.h24 ?? 0,
        priceChange24h: primary.priceChange?.h24 ?? 0,
        buys24h: primary.txns?.h24?.buys ?? 0,
        sells24h: primary.txns?.h24?.sells ?? 0,
        poolName: `${primary.baseToken.symbol}/${primary.quoteToken.symbol}`,
        poolAddress: primary.pairAddress,
        url: primary.url,
        imageUrl: primary.info?.imageUrl ?? null,
        symbol: primary.baseToken.symbol,
      },
      allPools: pairs.map((p) => ({
        name: `${p.baseToken.symbol}/${p.quoteToken.symbol}`,
        address: p.pairAddress,
        liquidityUsd: p.liquidity?.usd ?? 0,
        dex: p.dexId,
      })),
      fetchedAt: Date.now(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
