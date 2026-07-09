"use client";

import { useState } from "react";
import PriceDashboard from "@/components/PriceDashboard";
import PnLCalculator from "@/components/PnLCalculator";
import MemeGenerator from "@/components/MemeGenerator";
import WhaleWatch from "@/components/WhaleWatch";
import Leaderboard from "@/components/Leaderboard";
import AIAssistant from "@/components/AIAssistant";
import Charts from "@/components/Charts";
import PortfolioTracker from "@/components/PortfolioTracker";
import NewsFeed from "@/components/NewsFeed";

const TABS = [
  { id: "dashboard", label: "📊 Dashboard" },
  { id: "charts", label: "📈 Charts" },
  { id: "portfolio", label: "👛 Portfolio" },
  { id: "pnl", label: "💰 PnL Calculator" },
  { id: "meme", label: "🎨 Meme Generator" },
  { id: "whale", label: "🐋 Whale Watch" },
  { id: "leaderboard", label: "🔥 Trending Wallets" },
  { id: "news", label: "📰 News" },
  { id: "ai", label: "🤖 AI Assistant" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function Tabs() {
  const [active, setActive] = useState<TabId>("dashboard");

  return (
    <div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
              active === t.id
                ? "bg-amber-600 text-white"
                : "bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {active === "dashboard" && <PriceDashboard />}
      {active === "charts" && <Charts />}
      {active === "portfolio" && <PortfolioTracker />}
      {active === "pnl" && <PnLCalculator />}
      {active === "meme" && <MemeGenerator />}
      {active === "whale" && <WhaleWatch />}
      {active === "leaderboard" && <Leaderboard />}
      {active === "news" && <NewsFeed />}
      {active === "ai" && <AIAssistant />}
    </div>
  );
}
