import { NextResponse } from "next/server";
import { fetchTopHolders, fetchRecentTransfers, buildLeaderboard } from "@/lib/blockscout";
import { TOKEN_CONFIG } from "@/lib/config";

export async function GET() {
  if (!TOKEN_CONFIG.tokenAddress) {
    return NextResponse.json(
      { configured: false, error: "TOKEN_CONFIG.tokenAddress is not set yet." },
      { status: 200 }
    );
  }

  try {
    const [holders, transfers] = await Promise.all([
      fetchTopHolders(TOKEN_CONFIG.tokenAddress, 25),
      fetchRecentTransfers(TOKEN_CONFIG.tokenAddress, 150),
    ]);

    const leaderboard = buildLeaderboard(transfers).slice(0, 20);

    const recentActivity = transfers.slice(0, 20).map((t) => ({
      from: t.from.hash,
      to: t.to.hash,
      amount: Number(t.total.value) / 10 ** Number(t.total.decimals || 18),
      txHash: t.tx_hash,
      timestamp: t.timestamp,
    }));

    return NextResponse.json({
      configured: true,
      holders,
      leaderboard,
      recentActivity,
      recentTransferCount: transfers.length,
      fetchedAt: Date.now(),
    });
  } catch (err) {
    return NextResponse.json(
      { configured: true, error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
