import { NextRequest, NextResponse } from "next/server";
import { TOKEN_CONFIG } from "@/lib/config";

const BLOCKSCOUT = "https://robinhoodchain.blockscout.com/api/v2";

export async function GET(req: NextRequest) {
  const wallet = req.nextUrl.searchParams.get("address");
  if (!wallet) {
    return NextResponse.json({ error: "address query param is required" }, { status: 400 });
  }
  if (!TOKEN_CONFIG.tokenAddress) {
    return NextResponse.json({ error: "Token address not configured" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `${BLOCKSCOUT}/addresses/${wallet}/token-balances`,
      { next: { revalidate: 20 } }
    );
    if (!res.ok) throw new Error(`Blockscout error: ${res.status}`);
    const balances = await res.json();

    const hoodie = Array.isArray(balances)
      ? balances.find((b: { token?: { address?: string; address_hash?: string } }) => {
          const tokenAddr = (b.token?.address_hash ?? b.token?.address ?? "").toLowerCase();
          return tokenAddr === TOKEN_CONFIG.tokenAddress.toLowerCase();
        })
      : null;

    if (!hoodie) {
      return NextResponse.json({ wallet, balance: 0, found: false });
    }

    const decimals = Number(hoodie.token?.decimals ?? 18);
    const rawBalance = Number(hoodie.value ?? 0);
    const balance = rawBalance / 10 ** decimals;

    return NextResponse.json({ wallet, balance, found: true, symbol: hoodie.token?.symbol });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
