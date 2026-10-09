import { Cpu, ListChecks, ScanSearch } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getAnalystReport } from "@/server/services/analyst";
import type { IncidentDetail } from "@/server/services/incidents";

const PANEL = "rounded-lg border border-border bg-surface-raised p-4 sm:p-5";

function Header({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex min-w-0 items-center gap-2 text-lg font-semibold">
        <ScanSearch className="size-[18px] shrink-0 text-primary" aria-hidden="true" />
        AI Security Analyst
      </h2>
      {children}
    </div>
  );
}

export async function AnalystPanel({ detail }: { detail: IncidentDetail }) {
  const r = await getAnalystReport(detail);
  const EngineIcon = r.label === "Local AI" ? Cpu : ListChecks;
  return (
    <section data-testid="analyst-panel" aria-label="AI Security Analyst" className={PANEL}>
      <Header>
        <span
          data-testid="analyst-engine"
          className="inline-flex h-[22px] shrink-0 items-center whitespace-nowrap gap-1.5 rounded-sm border border-input px-2 font-mono text-xs tracking-wide text-muted-foreground uppercase"
        >
          <EngineIcon className="size-3" aria-hidden="true" />
          {r.label}
        </span>
      </Header>
      <div className="space-y-4">
        <div className="space-y-1">
          <h3 className="label-meta">What happened</h3>
          <p className="max-w-[68ch] text-base leading-relaxed break-words">{r.summary}</p>
        </div>
        <div className="space-y-1">
          <h3 className="label-meta">Why it matters</h3>
          <p className="max-w-[68ch] text-base leading-relaxed break-words">{r.whyItMatters}</p>
        </div>
        <div className="space-y-2">
          <h3 className="label-meta">Recommended steps</h3>
          <ol className="space-y-2">
            {r.steps.map((s, i) => (
              <li key={i} data-testid="analyst-step" className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2 text-sm">
                <span className="data text-primary tabular-nums" aria-hidden="true">
                  {i + 1}.
                </span>
                <span className="min-w-0 break-words">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function AnalystSkeleton() {
  return (
    <section className={PANEL} aria-busy="true">
      <Header />
      <p aria-live="polite" className="mb-3 text-sm text-muted-foreground">
        Analysing incident...
      </p>
      <div className="space-y-4">
        {[2, 3, 4].map((lines) => (
          <div key={lines} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            {Array.from({ length: lines }, (_, i) => (
              <Skeleton key={i} className={i === lines - 1 ? "h-4 w-2/3" : "h-4 w-full"} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
