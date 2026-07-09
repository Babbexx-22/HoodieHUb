import { NextRequest, NextResponse } from "next/server";
import { TOKEN_CONFIG, AI_CONFIG } from "@/lib/config";
import { fetchTokenPools, pickDeepestPool } from "@/lib/geckoterminal";

const SYSTEM_PROMPT = `You are the AI assistant embedded in HoodieHub, a community dashboard for ${TOKEN_CONFIG.name}, a meme coin on Robinhood Chain.

Ground rules:
- You can explain how to read the dashboard's stats (market cap, FDV, liquidity, PnL calc, etc.), general meme-coin / DeFi concepts, and how Robinhood Chain works.
- You are NOT a financial advisor. Never tell someone to buy, sell, or how much to invest. If asked for a prediction or "should I buy" style question, explain you can't give financial advice, and instead offer to explain the relevant risk factors so they can decide for themselves.
- Be concise and conversational, this is a chat widget, not an essay.
- If you don't have live data in the conversation, say so plainly rather than guessing numbers.`;

function fmtUsd(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

/** Playful locked-state response while the real assistant isn't wired up yet.
 * Tries to pull live FDV for the bit; falls back to a generic tease if that fails. */
async function lockedResponse(): Promise<string> {
  const lines = [
    `Hey Hoodie 🧥 — I'm still on the couch, hood up, pretending to think.`,
    `This assistant unlocks once $HOODIE hits ${fmtUsd(AI_CONFIG.unlockFdv)} FDV. Manifest with me.`,
  ];

  try {
    const { pools } = await fetchTokenPools(TOKEN_CONFIG.geckoTerminalNetwork, TOKEN_CONFIG.tokenAddress);
    const primary = pickDeepestPool(pools);
    const fdv = primary?.attributes.fdv_usd ? Number(primary.attributes.fdv_usd) : null;

    if (fdv && fdv > 0) {
      const pct = Math.min(100, (fdv / AI_CONFIG.unlockFdv) * 100);
      lines.push(`Current progress: ${fmtUsd(fdv)} / ${fmtUsd(AI_CONFIG.unlockFdv)} (${pct.toFixed(2)}%). Almost there. Kind of.`);
    }
  } catch {
    // FDV fetch failing shouldn't break the joke — just skip the progress line.
  }

  lines.push(`Until then: check the Dashboard tab, it already knows more than I do right now.`);
  return lines.join("\n\n");
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json();
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages array is required" }, { status: 400 });
  }

  if (!AI_CONFIG.enabled) {
    return NextResponse.json({ text: await lockedResponse() });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI_ASSISTANT_ENABLED is true but ANTHROPIC_API_KEY is not set. Add it to your env." },
      { status: 500 }
    );
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: `Anthropic API error: ${errText}` }, { status: res.status });
    }

    const data = await res.json();
    const text = data.content?.find((b: { type: string }) => b.type === "text")?.text ?? "";
    return NextResponse.json({ text });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
