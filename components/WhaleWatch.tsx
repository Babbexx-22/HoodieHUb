"use client";

import { useEffect, useState } from "react";

type WhaleResponse = {
  configured: boolean;
  error?: string;
  holders?: { address: { hash: string; ens_domain_name?: string | null }; value: string }[];
  recentTransferCount?: number;
};

function short(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export default function WhaleWatch() {
  const [data, setData] = useState<WhaleResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/whales")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="rounded-2xl border border-neutral-800 p-6 animate-pulse text-neutral-400">Loading holder data…</div>;
  }

  if (!data?.configured) {
    return (
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full max-w-2xl mx-auto">
        <h3 className="text-lg font-semibold mb-2">Whale Watch</h3>
        <div className="text-sm text-neutral-400 space-y-2">
          <p>
            Needs the confirmed $HOODIE contract address on Robinhood Chain. Pin it in{" "}
            <code>lib/config.ts</code> (<code>TOKEN_CONFIG.tokenAddress</code>) and this panel will pull top
            holders and recent transfers live from Blockscout.
          </p>
          <p>Verify the address against official links before pinning it — same-symbol scam tokens are common on new chains.</p>
        </div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="rounded-2xl border border-red-900 bg-red-950/30 p-6 text-red-300 w-full">
        <p className="font-semibold mb-1">Couldn&apos;t load whale data</p>
        <p className="text-sm opacity-80">{data.error}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Top Holders</h3>
        <span className="text-xs text-neutral-500">{data.recentTransferCount} recent transfers scanned</span>
      </div>
      <div className="space-y-2">
        {data.holders?.map((h, i) => (
          <div key={h.address.hash} className="flex justify-between text-sm py-1.5 border-b border-neutral-800/60 last:border-0">
            <span className="text-neutral-300">
              <span className="text-neutral-600 mr-2">#{i + 1}</span>
              {h.address.ens_domain_name ?? short(h.address.hash)}
            </span>
            <a
              href={`https://robinhoodchain.blockscout.com/address/${h.address.hash}`}
              target="_blank"
              rel="noreferrer"
              className="text-neutral-500 hover:text-white underline underline-offset-2"
            >
              view →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
