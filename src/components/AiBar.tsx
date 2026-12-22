import { ChevronUp, Sparkles } from "lucide-react";
import { useState } from "react";

const SUGGESTIONS = ["overdue", "Dev Patel", "in review"];

export function AiBar({ onAsk }: { onAsk: (q: string) => void }) {
  const [q, setQ] = useState("");

  return (
    <div className="glass-strip mx-3 mb-3 mt-4 rounded-2xl border border-white/60 p-2.5 shadow-[0_-1px_0_rgba(255,255,255,0.6)_inset] sm:mx-4">
      <div className="flex items-center gap-2 px-2 pt-0.5 pb-2">
        <Sparkles className="size-3.5 text-accent-500" />
        <p className="text-[12px] font-medium text-zinc-600">
          What would you like to explore next?
        </p>
        <ChevronUp className="ml-auto size-3.5 text-zinc-400" />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) onAsk(q.trim());
        }}
        className="flex items-center gap-2 rounded-xl border border-zinc-900/[0.06] bg-white/90 px-3 py-2 shadow-[0_1px_2px_rgba(16,16,40,0.05)] focus-within:border-accent-300"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="I want to know what caused the drop-off in review…"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400"
        />
        <span className="hidden shrink-0 items-center gap-1 sm:flex">
          {SUGGESTIONS.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => {
                setQ(s);
                onAsk(s);
              }}
              className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 transition-colors hover:bg-amber-200"
            >
              /{s}
            </button>
          ))}
        </span>
      </form>
    </div>
  );
}
