import { Lightbulb } from "lucide-react";

export function InsightsCard({
  stat,
  headline,
  body,
}: {
  stat: string;
  headline: string;
  body: string;
}) {
  return (
    <div className="aurora relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-[24px] p-6 text-white shadow-card">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
        <Lightbulb className="size-3" />
        Insights
      </span>

      <p className="font-display mt-6 text-6xl font-semibold tracking-tight tabular">{stat}</p>
      <p className="mt-3 text-[15px] leading-snug font-semibold">{headline}</p>
      <p className="mt-2 text-[13px] leading-relaxed text-white/80">{body}</p>

      <div className="mt-auto flex items-center gap-1.5 pt-6">
        <span className="h-1 w-10 rounded-full bg-white" />
        <span className="h-1 w-6 rounded-full bg-white/35" />
        <span className="h-1 w-6 rounded-full bg-white/35" />
      </div>
    </div>
  );
}
