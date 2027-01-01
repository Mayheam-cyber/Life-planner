"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
import { signOut } from "@/app/actions";
import { ACCOUNT_ITEM, NAV_GROUPS, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

interface SidebarPanelProps {
  year: number;
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
  className?: string;
}

function NavLink({
  item,
  collapsed,
  active,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "flex h-12 items-center gap-3 rounded-full px-4 text-[0.95rem] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        collapsed && "justify-center px-0",
        active
          ? "bg-sidebar-accent text-sidebar-primary"
          : "text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <span className={cn("truncate", collapsed && "sr-only")}>{item.label}</span>
    </Link>
  );
}

export function SidebarPanel({
  year,
  collapsed,
  onToggle,
  onNavigate,
  className,
}: SidebarPanelProps) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div
      className={cn(
        "flex h-full flex-col gap-4 rounded-[2rem] bg-sidebar p-3 text-sidebar-foreground",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-0.5 px-4 pt-3", collapsed && "items-center px-0")}>
        {!collapsed && (
          <span className="text-[0.7rem] font-medium tracking-widest text-sidebar-muted uppercase">
            Private planner
          </span>
        )}
        <span className="font-heading text-2xl leading-tight font-semibold">
          {collapsed ? String(year).slice(2) : `${year} Tracker`}
        </span>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              {!collapsed && (
                <p className="px-4 pb-1 text-[0.7rem] tracking-widest text-sidebar-muted uppercase">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  collapsed={collapsed}
                  active={isActive(item.href)}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </div>
      </nav>

      <div className="flex flex-col gap-1 border-t border-sidebar-border pt-3">
        <NavLink
          item={ACCOUNT_ITEM}
          collapsed={collapsed}
          active={isActive(ACCOUNT_ITEM.href)}
          onNavigate={onNavigate}
        />
        <form action={signOut}>
          <button
            type="submit"
            title={collapsed ? "Sign out" : undefined}
            className={cn(
              "flex h-12 w-full items-center gap-3 rounded-full px-4 text-[0.95rem] font-medium text-sidebar-muted outline-none transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              collapsed && "justify-center px-0",
            )}
          >
            <LogOut className="size-5 shrink-0" aria-hidden="true" />
            <span className={cn(collapsed && "sr-only")}>Sign out</span>
          </button>
        </form>
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className={cn(
              "flex h-12 items-center gap-3 rounded-full px-4 text-[0.95rem] font-medium text-sidebar-muted outline-none transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? (
              <ChevronsRight className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <ChevronsLeft className="size-5 shrink-0" aria-hidden="true" />
                Collapse
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
