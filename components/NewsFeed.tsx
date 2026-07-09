import { NEWS_ITEMS } from "@/lib/news";

const TAG_COLORS: Record<string, string> = {
  Community: "bg-blue-500/15 text-blue-400",
  Dev: "bg-purple-500/15 text-purple-400",
  Market: "bg-emerald-500/15 text-emerald-400",
  Announcement: "bg-amber-500/15 text-amber-400",
};

export default function NewsFeed() {
  return (
    <div className="w-full grid gap-3 sm:grid-cols-2">
      {NEWS_ITEMS.map((item, i) => (
        <div key={i} className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TAG_COLORS[item.tag]}`}>{item.tag}</span>
            <span className="text-xs text-neutral-500">{item.date}</span>
          </div>
          <h4 className="font-semibold mb-1">{item.title}</h4>
          <p className="text-sm text-neutral-400">{item.summary}</p>
          {item.url && (
            <a href={item.url} target="_blank" rel="noreferrer" className="text-xs text-neutral-500 hover:text-white underline underline-offset-2 mt-2 inline-block">
              Read more →
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
