"use client";

import { useEffect, useState } from "react";
import HoodieIcon from "@/components/HoodieIcon";

type Activity = { from: string; to: string; amount: number; txHash: string; timestamp: string };

function short(addr: string) {
  return `${addr.slice(0, 5)}…${addr.slice(-3)}`;
}

function sizeLabel(amount: number) {
  if (amount > 1_000_000) return "🐋 WHALE MOVE";
  if (amount > 100_000) return "🦈 BIG MOVE";
  return "🐟 transfer";
}

export default function ActivityTicker() {
  const [items, setItems] = useState<Activity[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/whales");
        const data = await res.json();
        if (!cancelled && data.configured && data.recentActivity) {
          setItems(data.recentActivity);
        }
      } catch {
        // silently skip — the ticker is decorative, don't block the page on it
      }
    }
    load();
    const id = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (!items || items.length === 0) return null;

  // Duplicate the list so the marquee loops seamlessly.
  const loopItems = [...items, ...items];

  return (
    <div className="relative overflow-hidden rounded-full border border-amber-900/40 bg-neutral-900/70 mb-6 py-2.5">
      <div className="flex whitespace-nowrap animate-[ticker_40s_linear_infinite]">
        {loopItems.map((item, i) => (
          <span key={i} className="flex items-center gap-2 px-6 text-sm text-neutral-300 shrink-0">
            <HoodieIcon className="w-4 h-4 opacity-70" />
            <span className="text-amber-400 font-semibold">{sizeLabel(item.amount)}</span>
            <span>
              {item.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })} HOODIE
            </span>
            <span className="text-neutral-500">
              {short(item.from)} → {short(item.to)}
            </span>
            <span className="text-neutral-700">•</span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
