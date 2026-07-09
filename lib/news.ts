// Hand-curated news/updates feed. No backend needed — just edit this array
// and redeploy. Add newest entries at the top.

export type NewsItem = {
  date: string; // e.g. "2026-07-09"
  title: string;
  summary: string;
  url?: string;
  tag: "Community" | "Dev" | "Market" | "Announcement";
};

export const NEWS_ITEMS: NewsItem[] = [
  {
    date: "2026-07-09",
    title: "HoodieHub v1 launches",
    summary: "Community-built dashboard goes live with price tracking, PnL calculator, meme generator, whale watch, and more.",
    tag: "Announcement",
  },
  {
    date: "2026-07-08",
    title: "$HOODIE gains traction on Robinhood Chain",
    summary: "Trading volume and liquidity across Uniswap V3/V4 and Bankr continue to grow as the token gains attention.",
    tag: "Market",
  },
  // Add new entries above this line.
];
