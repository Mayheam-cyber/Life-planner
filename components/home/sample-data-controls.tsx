"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { loadSampleData, removeSampleData, type ActionResult } from "@/app/home-actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SampleDataControls({ show = "both" }: { show?: "both" | "load" }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [running, setRunning] = useState<"load" | "remove" | null>(null);

  function run(kind: "load" | "remove") {
    setRunning(kind);
    startTransition(async () => {
      setResult(await (kind === "load" ? loadSampleData() : removeSampleData()));
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" className="h-12 rounded-full px-6" disabled={pending} onClick={() => run("load")}>
          {pending && running === "load" ? <Loader2 className="animate-spin" data-icon="inline-start" /> : null}
          Load sample data
        </Button>
        {show === "both" ? (
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-full px-6"
            disabled={pending}
            onClick={() => run("remove")}
          >
            {pending && running === "remove" ? <Loader2 className="animate-spin" data-icon="inline-start" /> : null}
            Remove sample data
          </Button>
        ) : null}
      </div>
      {result?.message ? (
        <p
          role={result.ok ? "status" : "alert"}
          className={cn("text-sm", result.ok ? "text-muted-foreground" : "text-destructive")}
        >
          {result.message}
        </p>
      ) : null}
    </div>
  );
}
