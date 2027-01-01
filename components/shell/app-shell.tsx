"use client";

import { useState, useTransition } from "react";
import { Menu } from "lucide-react";
import { setSidebarCollapsed } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { SidebarPanel } from "@/components/shell/sidebar-panel";
import { cn } from "@/lib/utils";

interface AppShellProps {
  year: number;
  initialCollapsed: boolean;
  children: React.ReactNode;
}

export function AppShell({ year, initialCollapsed, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    startTransition(() => {
      void setSidebarCollapsed(next);
    });
  }

  return (
    <div className="flex min-h-dvh">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 p-3 transition-[width] duration-200 md:block",
          collapsed ? "w-24" : "w-72",
        )}
      >
        <SidebarPanel year={year} collapsed={collapsed} onToggle={toggle} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-background/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur md:hidden">
          <Button
            variant="outline"
            className="size-12 rounded-full"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </Button>
          <span className="font-heading text-lg font-semibold">{year} Tracker</span>
        </header>
        <main className="flex-1 px-4 pt-2 pb-12 md:px-8 md:pt-8 lg:px-10">{children}</main>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[88vw] max-w-80 gap-0 border-0 bg-sidebar p-2">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Move between planner sections.</SheetDescription>
          <SidebarPanel
            year={year}
            collapsed={false}
            onNavigate={() => setOpen(false)}
            className="rounded-none p-2"
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
