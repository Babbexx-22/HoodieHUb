import Tabs from "@/components/Tabs";
import HoodieIcon from "@/components/HoodieIcon";
import CreatorCredit from "@/components/CreatorCredit";
import ActivityTicker from "@/components/ActivityTicker";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white bg-[radial-gradient(ellipse_at_top,_rgba(180,83,9,0.12),_transparent_60%)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <header className="mb-6 flex items-center gap-4">
          <HoodieIcon className="w-14 h-14 shrink-0" glow />
          <div>
            <h1 className="text-3xl font-black tracking-tight">
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">$HOODIE</span>Hub
            </h1>
            <p className="text-neutral-400 mt-1 text-sm">
              Community dashboard for $HOODIE on Robinhood Chain — built for the community, by the community.
            </p>
          </div>
        </header>

        <div className="mb-6">
          <CreatorCredit />
        </div>

        <ActivityTicker />

        <Tabs />
        <footer className="mt-16 text-xs text-neutral-600 text-center">
          Not affiliated with Robinhood. Data via GeckoTerminal &amp; Blockscout. Not financial advice.
        </footer>
      </div>
    </main>
  );
}
