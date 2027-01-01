import { cn } from "@/lib/utils";

export function WidgetCard({
  title,
  badge,
  className,
  children,
}: {
  title: string;
  badge?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-[2rem] p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        {badge ? (
          <span className="rounded-full bg-card px-3 py-1 text-xs font-medium">{badge}</span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-card/70 p-4 text-sm text-muted-foreground">{children}</p>;
}
