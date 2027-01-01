import type { NavItem } from "@/lib/nav";

export function ComingLater({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-4xl font-semibold text-balance">{item.label}</h1>
        {item.description ? (
          <p className="text-pretty text-muted-foreground">{item.description}</p>
        ) : null}
      </header>
      <section className="flex flex-col items-start gap-4 rounded-[2rem] bg-lavender p-8 md:p-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-card">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-semibold">Coming later</h2>
        <p className="max-w-md text-pretty">
          This section is not built yet. Nothing here is saved or synced for now.
        </p>
      </section>
    </div>
  );
}
