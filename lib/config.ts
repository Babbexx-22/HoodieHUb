// Central place to pin the real $HOODIE identity once confirmed.
// Until then, the app falls back to a live text search on DexScreener.

export const TOKEN_CONFIG = {
  symbol: "HOODIE",
  name: "$HOODIE",
  chainId: "robinhoodchain", // DexScreener chain slug (fallback source)
  geckoTerminalNetwork: "robinhood", // GeckoTerminal network slug — primary source
  // Confirmed by user against official links — cross-check again yourself
  // on https://robinhoodchain.blockscout.com before going live.
  tokenAddress: "0xc72c01aab5f5678dc1d6f5c6d2b417d91d402ba3",
  // Fallback search term used while tokenAddress is empty.
  searchQuery: "HOODIE",
};

// AI Assistant gate — flip to true (or set AI_ASSISTANT_ENABLED=true in env)
// once you're ready to wire up the real Claude-powered assistant.
export const AI_CONFIG = {
  enabled: process.env.AI_ASSISTANT_ENABLED === "true",
  unlockFdv: 100_000_000, // the bit: assistant "unlocks" at $100M FDV
};
