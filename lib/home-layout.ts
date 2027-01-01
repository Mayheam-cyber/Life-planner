export const WIDGETS = [
  { id: "greeting", label: "Greeting and date" },
  { id: "glance", label: "At a glance" },
  { id: "upcoming", label: "Upcoming events" },
  { id: "calendar", label: "Mini calendar" },
  { id: "quickadd", label: "Quick add" },
  { id: "habits", label: "Habits" },
  { id: "routine", label: "Routine checklist" },
  { id: "goals", label: "Goal progress" },
] as const;

export type WidgetId = (typeof WIDGETS)[number]["id"];

export interface HomeLayout {
  order: WidgetId[];
  hidden: WidgetId[];
}

const IDS: readonly string[] = WIDGETS.map((w) => w.id);

function validIds(value: unknown): WidgetId[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: WidgetId[] = [];
  for (const item of value) {
    if (typeof item === "string" && IDS.includes(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item as WidgetId);
    }
  }
  return out;
}

/** Accepts anything (stored JSON or form input) and returns a complete, valid layout. */
export function normalizeLayout(raw: unknown): HomeLayout {
  const source = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const order = validIds(source.order);
  for (const widget of WIDGETS) {
    if (!order.includes(widget.id)) order.push(widget.id);
  }
  return { order, hidden: validIds(source.hidden) };
}

export function widgetLabel(id: WidgetId): string {
  return WIDGETS.find((w) => w.id === id)?.label ?? id;
}
