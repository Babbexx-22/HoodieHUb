"use client";

import { useEffect, useState } from "react";

export default function PnLCalculator() {
  const [entryPrice, setEntryPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [amountUsd, setAmountUsd] = useState("");
  const [livePrice, setLivePrice] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/price")
      .then((r) => r.json())
      .then((d) => {
        const p = Number(d?.primary?.priceUsd);
        if (!Number.isNaN(p)) setLivePrice(p);
      })
      .catch(() => {});
  }, []);

  const entry = parseFloat(entryPrice);
  const exit = parseFloat(exitPrice || (livePrice ? String(livePrice) : ""));
  const usd = parseFloat(amountUsd);

  const valid = !Number.isNaN(entry) && entry > 0 && !Number.isNaN(usd) && usd > 0 && !Number.isNaN(exit);
  const tokens = valid ? usd / entry : 0;
  const exitValue = valid ? tokens * exit : 0;
  const pnl = valid ? exitValue - usd : 0;
  const pnlPct = valid ? (pnl / usd) * 100 : 0;

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full max-w-xl mx-auto">
      <h3 className="text-lg font-semibold mb-4">$HOODIE PnL Calculator</h3>

      <div className="space-y-4">
        <Field label="Entry price (USD)" value={entryPrice} onChange={setEntryPrice} placeholder="0.00004376" />
        <Field
          label={`Exit price (USD)${livePrice ? ` — leave blank to use live price ($${livePrice.toFixed(8)})` : ""}`}
          value={exitPrice}
          onChange={setExitPrice}
          placeholder={livePrice ? String(livePrice) : "0.00006000"}
        />
        <Field label="Amount invested (USD)" value={amountUsd} onChange={setAmountUsd} placeholder="100" />
      </div>

      {valid ? (
        <div className="mt-6 rounded-xl bg-neutral-800/60 p-4 space-y-2 text-sm">
          <Row label="Tokens acquired" value={tokens.toLocaleString(undefined, { maximumFractionDigits: 2 })} />
          <Row label="Exit value" value={`$${exitValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
          <Row
            label="PnL"
            value={`${pnl >= 0 ? "+" : ""}$${pnl.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${pnl >= 0 ? "+" : ""}${pnlPct.toFixed(1)}%)`}
            accent={pnl >= 0 ? "text-emerald-400" : "text-red-400"}
          />
        </div>
      ) : (
        <p className="mt-6 text-sm text-neutral-500">Fill in entry price and amount to see your PnL.</p>
      )}

      <p className="text-xs text-neutral-600 mt-4">Not financial advice — for entertainment and planning only.</p>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="block">
      <span className="text-xs text-neutral-400">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
      />
    </label>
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
