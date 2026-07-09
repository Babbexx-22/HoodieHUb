"use client";

import { useEffect, useState } from "react";

type LeaderboardEntry = { address: string; volume: number; txCount: number; diamondHands?: boolean };
type WhaleResponse = {
  configured: boolean;
  error?: string;
  leaderboard?: LeaderboardEntry[];
};

function short(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export default function Leaderboard() {
  const [data, setData] = useState<WhaleResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/whales")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="rounded-2xl border border-neutral-800 p-6 animate-pulse text-neutral-400">Loading trending wallets…</div>;
  }

  if (!data?.configured) {
    return (
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full max-w-2xl mx-auto">
        <h3 className="text-lg font-semibold mb-2">🔥 Trending Wallets / Leaderboard</h3>
        <p className="text-sm text-neutral-400">
          Ranks wallets by recent on-chain volume once the $HOODIE contract address is pinned in{" "}
          <code>lib/config.ts</code>. Uses the same Blockscout transfer feed as Whale Watch — no extra setup
          needed beyond that.
        </p>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="rounded-2xl border border-red-900 bg-red-950/30 p-6 text-red-300 w-full">
        <p className="font-semibold mb-1">Couldn&apos;t load leaderboard</p>
        <p className="text-sm opacity-80">{data.error}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full">
      <h3 className="text-lg font-semibold mb-1">🔥 Trending Wallets</h3>
      <p className="text-xs text-neutral-500 mb-4">
        Ranked by trading volume over the most recent transfer window. 💎🙌 = only received, never sent, in this window.
      </p>
      <div className="space-y-2">
        {data.leaderboard?.map((entry, i) => (
          <div key={entry.address} className="flex items-center justify-between text-sm py-1.5 border-b border-neutral-800/60 last:border-0">
            <div className="flex items-center gap-3">
              <span className={`w-6 text-center font-bold ${i < 3 ? "text-amber-400" : "text-neutral-600"}`}>
                {i + 1}
              </span>
              <span className="text-neutral-300">{short(entry.address)}</span>
              {entry.diamondHands && <span title="Diamond hands — only received, never sent">💎🙌</span>}
            </div>
            <div className="text-right">
              <p className="font-semibold">{entry.volume.toLocaleString(undefined, { maximumFractionDigits: 0 })} HOODIE</p>
              <p className="text-xs text-neutral-500">{entry.txCount} txns</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
