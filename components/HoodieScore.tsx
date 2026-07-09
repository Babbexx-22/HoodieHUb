"use client";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/**
 * Purely mechanical scoring — no AI involved. Combines three signals into
 * a single 0-100 "vibe" number:
 * - buy pressure (buys vs sells, 24h)
 * - price momentum (24h % change, saturating at +/-50%)
 * - volume/liquidity ratio (how much the pool is actually being used)
 */
export function computeHoodieScore(input: {
  buys24h: number;
  sells24h: number;
  priceChange24h: number;
  volume24h: number;
  liquidityUsd: number;
}) {
  const totalTx = input.buys24h + input.sells24h;
  const buyPressureScore = totalTx > 0 ? (input.buys24h / totalTx) * 100 : 50;

  const momentumScore = clamp(50 + input.priceChange24h, 0, 100);

  const turnover = input.liquidityUsd > 0 ? input.volume24h / input.liquidityUsd : 0;
  const activityScore = clamp(turnover * 100, 0, 100);

  const score = Math.round(buyPressureScore * 0.4 + momentumScore * 0.4 + activityScore * 0.2);
  return clamp(score, 0, 100);
}

function label(score: number) {
  if (score >= 80) return { text: "🔥 Degen Heat", color: "text-red-400" };
  if (score >= 60) return { text: "📈 Bullish Vibes", color: "text-amber-400" };
  if (score >= 40) return { text: "😐 Mixed Signals", color: "text-neutral-300" };
  if (score >= 20) return { text: "🥶 Ice Cold", color: "text-blue-400" };
  return { text: "💀 Rekt", color: "text-blue-300" };
}

export default function HoodieScore(props: {
  buys24h: number;
  sells24h: number;
  priceChange24h: number;
  volume24h: number;
  liquidityUsd: number;
}) {
  const score = computeHoodieScore(props);
  const { text, color } = label(score);

  return (
    <div className="rounded-2xl border border-amber-900/40 bg-neutral-900/60 p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-neutral-500 uppercase tracking-wide">Hoodie Score</p>
        <span className={`text-sm font-semibold ${color}`}>{text}</span>
      </div>
      <div className="flex items-end gap-3">
        <span className="text-4xl font-black tracking-tight">{score}</span>
        <span className="text-neutral-500 text-sm mb-1">/ 100</span>
      </div>
      <div className="h-2 rounded-full bg-neutral-800 overflow-hidden mt-3">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-amber-500 to-red-500 transition-all duration-700"
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-[11px] text-neutral-600 mt-2">
        Mechanical score from buy pressure, 24h momentum, and volume/liquidity turnover — not financial advice.
      </p>
    </div>
  );
}
