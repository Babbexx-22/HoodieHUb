"use client";

import { useState } from "react";

export default function PortfolioTracker() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ balance: number; found: boolean } | null>(null);
  const [priceUsd, setPriceUsd] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    if (!address.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const [balRes, priceRes] = await Promise.all([
        fetch(`/api/portfolio?address=${encodeURIComponent(address.trim())}`).then((r) => r.json()),
        fetch("/api/price").then((r) => r.json()),
      ]);
      if (balRes.error) throw new Error(balRes.error);
      setResult(balRes);
      const p = Number(priceRes?.primary?.priceUsd);
      if (!Number.isNaN(p)) setPriceUsd(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full max-w-xl mx-auto">
      <h3 className="text-lg font-semibold mb-1">👛 Portfolio Tracker</h3>
      <p className="text-xs text-neutral-500 mb-4">Read-only — paste any public wallet address, no connection required.</p>

      <div className="flex gap-2">
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && check()}
          placeholder="0x..."
          className="flex-1 rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/50"
        />
        <button
          onClick={check}
          disabled={loading}
          className="rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-neutral-800 px-4 py-2 text-sm font-semibold"
        >
          {loading ? "…" : "Check"}
        </button>
      </div>

      {error && <p className="text-sm text-red-400 mt-4">{error}</p>}

      {result && (
        <div className="mt-6 rounded-xl bg-neutral-800/60 p-4 space-y-2 text-sm">
          {result.found ? (
            <>
              <Row label="Balance" value={`${result.balance.toLocaleString(undefined, { maximumFractionDigits: 2 })} HOODIE`} />
              {priceUsd && (
                <Row
                  label="Value"
                  value={(result.balance * priceUsd).toLocaleString("en-US", { style: "currency", currency: "USD" })}
                  accent="text-emerald-400"
                />
              )}
            </>
          ) : (
            <p className="text-neutral-400">This wallet doesn&apos;t hold any $HOODIE.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-neutral-400">{label}</span>
      <span className={`font-semibold ${accent ?? ""}`}>{value}</span>
    </div>
  );
}
