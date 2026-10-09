"use client";

import { CircleCheck, CircleDot, Loader2, ScanSearch } from "lucide-react";
import type { ComponentType } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRunAction } from "@/hooks/use-run-action";
import { setIncidentStateAction } from "@/server/actions/incidents";
import { STATE_LABEL, STATES, type IncidentState } from "@/server/domain/security";

const ICON: Record<IncidentState, ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  open: CircleDot,
  investigating: ScanSearch,
  resolved: CircleCheck,
};

export function StateButtons({ id, state }: { id: number; state: IncidentState }) {
  const { pending, run } = useRunAction();
  const [clicked, setClicked] = useState<IncidentState | null>(null);

  return (
    <section aria-labelledby="resolution-title" className="surface space-y-3 p-4 sm:p-5">
      <h2 id="resolution-title" className="label-meta">
        Resolution state
      </h2>
      <div role="group" aria-label="Resolution state" className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_1fr]">
        {STATES.map((s) => {
          const current = s === state;
          const Icon = pending && clicked === s ? Loader2 : ICON[s];
          return (
            <Button
              key={s}
              type="button"
              variant={current ? "default" : "outline"}
              aria-pressed={current}
              disabled={current || pending}
              focusableWhenDisabled
              className={`min-w-0 gap-1.5 ${current ? "" : "data-disabled:opacity-50"}`}
              onClick={() => {
                setClicked(s);
                run(() => setIncidentStateAction({ id, state: s }), { success: `Incident marked ${STATE_LABEL[s]}` });
              }}
            >
              <Icon className={pending && clicked === s ? "size-3.5 animate-spin" : "size-3.5"} aria-hidden />
              {STATE_LABEL[s]}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
