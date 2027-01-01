export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const ACCENTS = [
  { id: "plum", label: "Plum", swatch: "oklch(0.44 0.1 330)" },
  { id: "rose", label: "Rose", swatch: "oklch(0.52 0.17 12)" },
  { id: "clay", label: "Clay", swatch: "oklch(0.52 0.12 45)" },
  { id: "forest", label: "Forest", swatch: "oklch(0.4 0.08 155)" },
] as const;
export type Accent = (typeof ACCENTS)[number]["id"];

export function parseTheme(value: unknown): Theme {
  return THEMES.find((t) => t === value) ?? "system";
}

export function parseAccent(value: unknown): Accent {
  return ACCENTS.find((a) => a.id === value)?.id ?? "plum";
}

export const PREF_COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  secure: true,
  sameSite: (process.env.NODE_ENV === "production" ? "lax" : "none") as "lax" | "none",
};

export interface Profile {
  display_name: string | null;
  timezone: string;
}

export interface Preferences {
  theme: Theme;
  accent: Accent;
  default_year: number | null;
  week_starts_on: number;
  sidebar_collapsed: boolean;
  home_layout: unknown;
}
