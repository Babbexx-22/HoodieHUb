"use client";

import { useEffect, useState } from "react";

type PrimaryPool = { url: string; poolName: string };

export default function Charts() {
  const [pool, setPool] = useState<PrimaryPool | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/price")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setPool(d.primary);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-900 bg-red-950/30 p-6 text-red-300 w-full">
        <p className="font-semibold mb-1">Couldn&apos;t load chart</p>
        <p className="text-sm opacity-80">{error}</p>
      </div>
    );
  }

  if (!pool) {
    return <div className="rounded-2xl border border-neutral-800 p-6 animate-pulse text-neutral-400">Loading chart…</div>;
  }

  // GeckoTerminal supports embeddable iframes: append ?embed=1&info=0&swaps=0
  const embedUrl = `${pool.url}${pool.url.includes("?") ? "&" : "?"}embed=1&info=0&swaps=1`;

  return (
    <div className="rounded-3xl border border-amber-900/40 bg-neutral-900/60 p-2 w-full">
      <iframe
        src={embedUrl}
        title="HOODIE price chart"
        className="w-full h-[420px] sm:h-[560px] lg:h-[640px] rounded-2xl"
        style={{ border: 0 }}
      />
      <a
        href={pool.url}
        target="_blank"
        rel="noreferrer"
        className="block text-center text-xs text-neutral-500 hover:text-amber-400 py-2"
      >
        Open full chart on GeckoTerminal →
      </a>
    </div>
  );
}
