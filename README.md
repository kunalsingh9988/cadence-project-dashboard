# Cadence — Project Management Dashboard

A clean, modern project management dashboard that lets managers and team members
manage projects, track tasks, monitor deadlines and see team workload from one
place. Built as a high-fidelity, fully interactive front-end concept.

**Live demo:** https://cadence-dashboard-tau.vercel.app · **Stack:** React 19 · TypeScript · Vite · Tailwind CSS 4 · Framer Motion · Recharts · lucide-react

## What's inside

### 1 · Dashboard Overview
- KPI cards for active projects, open tasks, completed tasks and overdue work, each with a trend sparkline and delta chip.
- 14-day task-activity chart (created vs completed) and a status-breakdown donut.
- Project progress list with animated progress bars and member stacks.
- Team workload panel (estimated load vs weekly capacity, color-coded) and a "Needs attention" alert rail for overdue and at-risk work.

### 2 · Task Management
- Full task list with name, description, project tag, priority flag, status pill, assignee and due date.
- Filter by status chips, project dropdown and live search (topbar + view).
- **List ⇄ Board toggle** — grouped kanban columns by status.
- One-tap complete via custom checkboxes; create and edit via a dedicated modal.

### 3 · Project & Team Overview
- Project cards with completion ring, open/done/overdue counts, member stack and due date — clicking a card deep-links into a filtered task list.
- Team cards with per-person open/done/overdue stats, capacity ring, load bar and current work list.

### 4 · Task Details
- Slide-over drawer: description, editable status / priority / assignee / due date, subtask checklist with progress, comments thread and activity timeline.

### 5 · Responsive
- Sidebar collapses into an animated off-canvas drawer below `lg`.
- Stat grid 4 → 2 → 1 columns; tables condense; filters become a scrollable chip rail; kanban stacks vertically.

## Design system

| Token | Value |
|---|---|
| Canvas | `#f4f4f7` soft neutral gray |
| Surface | White cards, 20px radius, `ring-black/5` + layered soft shadow |
| Ink (sidebar) | `#0b0b14` with an indigo ambient glow |
| Accent | Indigo→violet ramp (`#a3a8fc → #4b3ac7`) |
| Status | To do zinc · In progress sky · In review violet · Done emerald · Overdue rose |
| Type | **Sora** for display/numbers · **Inter** for UI text |
| Icons | lucide-react, 1.8–2.2px stroke |

**Reusable components:** `Avatar`/`AvatarStack`, `StatusBadge`, `PriorityBadge`,
`ProgressBar`, `ProgressRing`, `StatCard`, `TaskDrawer`, `TaskModal`, chart
widgets — all driven by typed props and shared status/priority metadata maps.

## Design approach & user flow

- **Glance → drill-down hierarchy.** The overview answers "are we healthy?" in
  three passes: KPIs first, trends second, then actionable lists (alerts,
  workload, progress). Every list row is a drill-down entry point.
- **Status as a color language.** The same five hues carry across pills, board
  columns, the donut and progress elements, so state is readable at a glance.
- **Calm surface, loud exceptions.** The canvas is deliberately quiet — warm
  grays, soft shadows — so rose/amber attention states (overdue, capacity
  > 85%) genuinely pop.
- **Primary flow:** scan KPIs → spot a red alert → click through to the task
  drawer → reassign / re-date / comment → create new work from the persistent
  "New task" action.
- **Motion with intent.** Spring-based drawer/modal entry, animated progress
  and chart reveals, layout-animated list reordering — all under ~1s ease-out
  curves so the interface feels responsive, never busy.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
```

## Project structure

```
src/
├── data.ts            # mock workspace: 8 members · 6 projects · 32 tasks
├── store.tsx          # reducer-backed store (tasks CRUD, comments, subtasks)
├── types.ts           # domain model
├── utils.ts           # dates, overdue logic, workload math
├── components/        # design-system atoms + drawer, modal, charts, shell
└── views/             # Overview · Tasks · Projects · Team
```
