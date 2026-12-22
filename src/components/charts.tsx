import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import { cn } from "../utils";
import type { Status } from "../types";

const WEEK = [
  { day: "Dec 8", created: 5, completed: 3 },
  { day: "Dec 9", created: 4, completed: 5 },
  { day: "Dec 10", created: 7, completed: 4 },
  { day: "Dec 11", created: 3, completed: 6 },
  { day: "Dec 12", created: 6, completed: 5 },
  { day: "Dec 15", created: 4, completed: 7 },
  { day: "Dec 16", created: 8, completed: 6 },
  { day: "Dec 17", created: 5, completed: 9 },
  { day: "Dec 18", created: 6, completed: 4 },
  { day: "Dec 19", created: 2, completed: 8 },
  { day: "Dec 20", created: 3, completed: 6 },
  { day: "Dec 21", created: 4, completed: 5 },
  { day: "Dec 22", created: 3, completed: 7 },
];

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-zinc-900/[0.06] bg-white/95 px-3 py-2 text-xs shadow-pop backdrop-blur">
      <p className="mb-1 font-semibold text-zinc-800">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-zinc-500">
          <span className="size-2 rounded-full" style={{ background: p.stroke || p.color }} />
          {p.dataKey === "completed" ? "Completed" : "Created"}: <b className="text-zinc-800">{p.value}</b>
        </p>
      ))}
    </div>
  );
}

export function TaskActivityChart() {
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
            Task activity
          </h3>
          <p className="text-xs text-zinc-500">Created vs completed · last 14 days</p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-medium text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-accent-500" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-zinc-300" /> Created
          </span>
        </div>
      </div>
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={WEEK} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="gDone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6a64f0" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#6a64f0" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a1a1aa" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#a1a1aa" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 6" stroke="rgba(16,16,40,0.06)" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              tickLine={false}
              axisLine={false}
              interval={2}
              dy={6}
            />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip content={<ChartTip />} cursor={{ stroke: "rgba(16,16,40,0.15)", strokeDasharray: "4 4" }} />
            <Area type="monotone" dataKey="created" stroke="#a1a1aa" strokeWidth={2} fill="url(#gCreated)" />
            <Area type="monotone" dataKey="completed" stroke="#6a64f0" strokeWidth={2.5} fill="url(#gDone)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const DONUT_META: { status: Status; label: string; color: string }[] = [
  { status: "done", label: "Done", color: "#10b981" },
  { status: "in-progress", label: "In progress", color: "#0ea5e9" },
  { status: "in-review", label: "In review", color: "#a855f7" },
  { status: "todo", label: "To do", color: "#cbd5e1" },
];

export function StatusDonut({ counts }: { counts: Record<Status, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const size = 168;
  const stroke = 20;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="card flex h-full flex-col p-5 sm:p-6">
      <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
        Status breakdown
      </h3>
      <p className="text-xs text-zinc-500">Where the work sits right now</p>

      <div className="mt-4 flex flex-1 items-center gap-5">
        <div className="relative shrink-0">
          <svg width={size} height={size} className="-rotate-90">
            {DONUT_META.map(({ status, color }) => {
              const frac = total ? counts[status] / total : 0;
              const dash = frac * c;
              const el = (
                <motion.circle
                  key={status}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={color}
                  strokeWidth={stroke}
                  strokeLinecap="butt"
                  strokeDasharray={`${dash} ${c - dash}`}
                  initial={{ strokeDashoffset: c / 4 }}
                  animate={{ strokeDashoffset: c / 4 - offset }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              );
              offset += dash;
              return el;
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display tabular text-3xl font-bold text-zinc-900">{total}</span>
            <span className="text-[11px] font-medium text-zinc-400">tasks</span>
          </div>
        </div>

        <ul className="flex-1 space-y-2.5">
          {DONUT_META.map(({ status, label, color }) => (
            <li key={status} className="flex items-center gap-2.5 text-sm">
              <span className="size-2.5 rounded-[4px]" style={{ background: color }} />
              <span className="text-zinc-600">{label}</span>
              <span className={cn("ml-auto font-semibold text-zinc-800 tabular")}>
                {counts[status]}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
