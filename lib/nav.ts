import {
  BookOpen,
  CalendarDays,
  Compass,
  Dumbbell,
  House,
  Repeat,
  Salad,
  Sunrise,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description?: string;
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Today",
    items: [
      { href: "/", label: "Home", icon: House },
      {
        href: "/calendar",
        label: "Calendar",
        icon: CalendarDays,
        description: "Events and plans for any month or year.",
      },
    ],
  },
  {
    label: "Life",
    items: [
      {
        href: "/vision-goals",
        label: "Vision & Goals",
        icon: Compass,
        description: "Your vision for the year and the goals that get you there.",
      },
      {
        href: "/habits",
        label: "Habits",
        icon: Repeat,
        description: "Daily habits with streaks and weekly targets.",
      },
      {
        href: "/routines",
        label: "Routines & Reset",
        icon: Sunrise,
        description: "Morning, evening and weekly reset routines.",
      },
      {
        href: "/fitness",
        label: "Fitness & Wellness",
        icon: Dumbbell,
        description: "Workouts, sleep and how you feel.",
      },
      {
        href: "/food",
        label: "Food & Nutrition",
        icon: Salad,
        description: "Meals, plans and nutrition notes.",
      },
    ],
  },
  {
    label: "Track",
    items: [
      {
        href: "/money",
        label: "Money",
        icon: Wallet,
        description: "Budgets, spending and savings.",
      },
      {
        href: "/year-log",
        label: "Year Log",
        icon: BookOpen,
        description: "A running log of the year, month by month.",
      },
    ],
  },
];

export const ACCOUNT_ITEM: NavItem = {
  href: "/account",
  label: "Account",
  icon: UserRound,
};

/** Sections that share the "Coming later" page, keyed by route segment. */
export const LATER_SECTIONS = Object.fromEntries(
  NAV_GROUPS.flatMap((g) => g.items)
    .filter((i) => i.href !== "/")
    .map((i) => [i.href.slice(1), i]),
) as Record<string, NavItem>;
