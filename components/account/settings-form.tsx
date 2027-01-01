"use client";

import { useActionState, useRef } from "react";
import { Loader2 } from "lucide-react";
import { saveSettings, type SettingsState } from "@/app/actions";
import { applyTheme } from "@/components/theme-sync";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { ACCENTS, THEMES, type Accent, type Theme } from "@/lib/prefs";

interface SettingsFormProps {
  initial: {
    displayName: string;
    timezone: string;
    defaultYear: number | null;
    weekStartsOn: 0 | 1;
    theme: Theme;
    accent: Accent;
  };
}

const pillClass =
  "flex h-12 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-5 text-sm font-medium transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50";

function Pill({
  name,
  value,
  defaultChecked,
  onChange,
  children,
}: {
  name: string;
  value: string | number;
  defaultChecked: boolean;
  onChange?: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="relative">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span className={pillClass}>{children}</span>
    </label>
  );
}

export function SettingsForm({ initial }: SettingsFormProps) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {
    status: "idle",
  });
  const tzRef = useRef<HTMLInputElement>(null);

  return (
    <form action={action} className="flex flex-col gap-6 rounded-[2rem] bg-card p-6 md:p-8">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="display_name">Name</FieldLabel>
          <Input
            id="display_name"
            name="display_name"
            defaultValue={initial.displayName}
            maxLength={80}
            autoComplete="given-name"
            className="h-12 rounded-full px-5 text-base"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="timezone">Timezone</FieldLabel>
          <div className="flex gap-2">
            <Input
              id="timezone"
              name="timezone"
              ref={tzRef}
              defaultValue={initial.timezone}
              required
              className="h-12 flex-1 rounded-full px-5 text-base"
            />
            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-full px-5"
              onClick={() => {
                if (tzRef.current) {
                  tzRef.current.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
                }
              }}
            >
              Use this device
            </Button>
          </div>
          <FieldDescription>Decides what counts as &quot;today&quot;.</FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="default_year">Planning year</FieldLabel>
          <Input
            id="default_year"
            name="default_year"
            type="number"
            inputMode="numeric"
            min={1900}
            max={2200}
            defaultValue={initial.defaultYear ?? ""}
            placeholder="Current year"
            className="h-12 rounded-full px-5 text-base"
          />
          <FieldDescription>Leave empty to always use the current year.</FieldDescription>
        </Field>

        <FieldSet>
          <FieldLegend variant="label">Week starts on</FieldLegend>
          <div className="flex flex-wrap gap-2">
            <Pill name="week_starts_on" value={1} defaultChecked={initial.weekStartsOn === 1}>
              Monday
            </Pill>
            <Pill name="week_starts_on" value={0} defaultChecked={initial.weekStartsOn === 0}>
              Sunday
            </Pill>
          </div>
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label">Theme</FieldLegend>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((theme) => (
              <Pill
                key={theme}
                name="theme"
                value={theme}
                defaultChecked={initial.theme === theme}
                onChange={() => applyTheme(theme)}
              >
                <span className="capitalize">{theme}</span>
              </Pill>
            ))}
          </div>
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label">Accent colour</FieldLegend>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((accent) => (
              <Pill
                key={accent.id}
                name="accent"
                value={accent.id}
                defaultChecked={initial.accent === accent.id}
                onChange={() => {
                  document.documentElement.dataset.accent = accent.id;
                }}
              >
                <span
                  aria-hidden="true"
                  className="size-4 rounded-full border border-border"
                  style={{ backgroundColor: accent.swatch }}
                />
                {accent.label}
              </Pill>
            ))}
          </div>
        </FieldSet>
      </FieldGroup>

      <div className="flex items-center gap-4">
        <Button type="submit" className="h-12 rounded-full px-8" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : null}
          Save changes
        </Button>
        {state.message ? (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
          >
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
