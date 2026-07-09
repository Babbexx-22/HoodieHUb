"use client";

import { useState, useRef, useEffect } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export default function AIAssistant() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hey Hoodie 🧥 — assistant's still in progress. Send anything, I'll tell you exactly how not-ready I am." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setMessages((m) => [...m, { role: "assistant", content: data.text }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: `⚠️ ${e instanceof Error ? e.message : "Something went wrong"}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 w-full max-w-2xl mx-auto flex flex-col h-[480px] sm:h-[600px]">
      <h3 className="text-lg font-semibold mb-3">🤖 HoodieHub Assistant</h3>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`text-sm rounded-xl px-3 py-2 max-w-[85%] ${m.role === "user" ? "bg-amber-600/20 ml-auto text-amber-100" : "bg-neutral-800 text-neutral-200"}`}>
            {m.content}
          </div>
        ))}
        {loading && <div className="text-sm text-neutral-500 px-3">thinking…</div>}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about the dashboard, the token, Robinhood Chain…"
          className="flex-1 rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
        />
        <button
          onClick={send}
          disabled={loading}
          className="rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-neutral-800 px-4 py-2 text-sm font-semibold"
        >
          Send
        </button>
      </div>
      <p className="text-xs text-neutral-600 mt-2">Not financial advice. Requires ANTHROPIC_API_KEY in your server env.</p>
    </div>
  );
}
