import { Ellipsis } from "lucide-react";
import { cn } from "../utils";

export function EllipsisBtn({ className }: { className?: string }) {
  return (
    <button
      className={cn(
        "grid size-8 place-items-center rounded-full border border-zinc-900/[0.08] text-zinc-400 transition-colors hover:border-zinc-300 hover:text-zinc-700",
        className,
      )}
      aria-label="More options"
    >
      <Ellipsis className="size-4" />
    </button>
  );
}

export function CardHeader({
  title,
  sub,
  right,
  className,
}: {
  title: string;
  sub?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between px-5 pt-5 sm:px-6", className)}>
      <div>
        <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">{title}</h3>
        {sub && <p className="mt-0.5 text-xs text-zinc-500">{sub}</p>}
      </div>
      {right ?? <EllipsisBtn />}
    </div>
  );
}
