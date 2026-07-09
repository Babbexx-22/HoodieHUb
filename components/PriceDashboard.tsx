"use client";

import { useEffect, useState, useRef } from "react";
import HoodieIcon from "@/components/HoodieIcon";
import HoodieScore from "@/components/HoodieScore";
import Confetti from "@/components/Confetti";

type PriceData = {
  priceUsd: string;
  marketCap: number | null;
  fdv: number | null;
  liquidityUsd: number;
  volume24h: number;
  priceChange24h: number;
  buys24h: number;
  sells24h: number;
  poolName: string;
  url: string;
  imageUrl: string | null;
  symbol: string;
};

type PriceResponse = {
  source: "geckoterminal" | "dexscreener";
  primary: PriceData;
  allPools: { name: string; address: string; liquidityUsd: number; dex: string }[];
  fetchedAt: number;
  error?: string;
};

function fmtUsd(n?: number | null, digits = 2) {
  if (n === undefined || n === null || Number.isNaN(n)) return "—";
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits });
}

function fmtPrice(p?: string) {
  const n = Number(p);
  if (!p || Number.isNaN(n)) return "—";
  if (n < 0.01) return `$${n.toFixed(8)}`;
  return fmtUsd(n, 4);
}

export default function PriceDashboard() {
  const [data, setData] = useState<PriceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [milestoneText, setMilestoneText] = useState<string | null>(null);
  const lastMilestoneRef = useRef<number | null>(null);

  const MILESTONE_STEP = 500_000; // fire confetti every $500k of market cap crossed upward

  async function load() {
    try {
      const res = await fetch("/api/price", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error ?? "Failed to load price");
      setData(json);
      setError(null);

      const mc = json.primary?.marketCap;
      if (typeof mc === "number" && mc > 0) {
        const bucket = Math.floor(mc / MILESTONE_STEP);
        if (lastMilestoneRef.current !== null && bucket > lastMilestoneRef.current) {
          setMilestoneText(`🎉 $HOODIE just crossed $${(bucket * MILESTONE_STEP).toLocaleString()} market cap!`);
          setConfettiTrigger((t) => t + 1);
          setTimeout(() => setMilestoneText(null), 6000);
        }
        lastMilestoneRef.current = bucket;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load price");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return (
      <div className="relative rounded-3xl border border-amber-900/40 bg-gradient-to-br from-neutral-900 via-neutral-900 to-amber-950/20 p-10 text-center overflow-hidden">
        <HoodieIcon className="w-20 h-20 mx-auto opacity-60 animate-bounce" />
        <p className="text-neutral-400 mt-4">Pulling up the hood…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-900 bg-red-950/30 p-6 text-red-300">
        <p className="font-semibold mb-1">Couldn&apos;t load price data</p>
        <p className="text-sm opacity-80">{error}</p>
        <p className="text-sm mt-2 opacity-70">
          Double check <code>lib/config.ts</code> has the right contract + network slug.
        </p>
      </div>
    );
  }

  const { primary, allPools, source } = data;
  const isUp = primary.priceChange24h >= 0;
  const buyPressure = primary.buys24h + primary.sells24h > 0
    ? Math.round((primary.buys24h / (primary.buys24h + primary.sells24h)) * 100)
    : 50;

  return (
    <div className="space-y-4">
      <Confetti trigger={confettiTrigger} />

      {milestoneText && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-amber-300 text-sm font-semibold text-center animate-pulse">
          {milestoneText}
        </div>
      )}

      {/* Hero card */}
      <div className="relative rounded-3xl border border-amber-900/40 bg-gradient-to-br from-neutral-900 via-neutral-900 to-amber-950/30 p-6 sm:p-8 overflow-hidden">
        {/* watermark hoodie, huge, behind content */}
        <HoodieIcon className="absolute -right-10 -bottom-14 w-72 h-72 opacity-[0.06] pointer-events-none rotate-6" />

        <div className="relative flex items-start gap-4 sm:gap-6">
          <div className="shrink-0 rounded-2xl bg-neutral-950/60 border border-amber-900/40 p-2 sm:p-3">
            <HoodieIcon className="w-16 h-16 sm:w-20 sm:h-20" glow />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm text-neutral-400 uppercase tracking-wider">${primary.symbol}</p>
              <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Live on Robinhood Chain
              </span>
            </div>
            <p className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
              {fmtPrice(primary.priceUsd)}
            </p>
            <span
              className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-bold ${
                isUp ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
              }`}
            >
              {isUp ? "▲" : "▼"} {isUp ? "+" : ""}
              {primary.priceChange24h.toFixed(2)}% (24h)
            </span>
          </div>
        </div>

        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
          <Stat label="Market Cap" value={fmtUsd(primary.marketCap)} />
          <Stat label="FDV" value={fmtUsd(primary.fdv)} />
          <Stat label="Liquidity" value={fmtUsd(primary.liquidityUsd)} />
          <Stat label="24h Volume" value={fmtUsd(primary.volume24h)} />
        </div>

        {/* buy/sell pressure bar — meme-dashboard staple */}
        <div className="relative mt-6">
          <div className="flex justify-between text-xs text-neutral-500 mb-1">
            <span className="text-emerald-400 font-semibold">{primary.buys24h} buys</span>
            <span className="text-red-400 font-semibold">{primary.sells24h} sells</span>
          </div>
          <div className="h-2.5 rounded-full bg-neutral-800 overflow-hidden flex">
            <div className="bg-emerald-500 h-full" style={{ width: `${buyPressure}%` }} />
            <div className="bg-red-500 h-full" style={{ width: `${100 - buyPressure}%` }} />
          </div>
        </div>

        <a
          href={primary.url}
          target="_blank"
          rel="noreferrer"
          className="relative inline-block mt-6 text-sm text-neutral-400 hover:text-amber-400 underline underline-offset-4"
        >
          View {primary.poolName} on {source === "geckoterminal" ? "GeckoTerminal" : "DexScreener"} →
        </a>
      </div>

      <HoodieScore
        buys24h={primary.buys24h}
        sells24h={primary.sells24h}
        priceChange24h={primary.priceChange24h}
        volume24h={primary.volume24h}
        liquidityUsd={primary.liquidityUsd}
      />

      {allPools.length > 1 && (
        <div className="rounded-2xl border border-neutral-800 p-4">
          <p className="text-sm text-neutral-400 mb-3 flex items-center gap-2">
            <HoodieIcon className="w-4 h-4 opacity-70" /> Liquidity across every pool ({allPools.length})
          </p>
          <div className="space-y-2">
            {allPools
              .sort((a, b) => b.liquidityUsd - a.liquidityUsd)
              .map((p) => (
                <div key={p.address} className="flex justify-between text-sm py-1 border-b border-neutral-800/60 last:border-0">
                  <span className="text-neutral-300">{p.dex} · {p.name}</span>
                  <span className="text-neutral-400">{fmtUsd(p.liquidityUsd)}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-neutral-950/50 border border-neutral-800/60 p-3">
      <p className="text-[10px] text-neutral-500 uppercase tracking-wide">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}
