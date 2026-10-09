import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnalystPanel, AnalystSkeleton } from "@/components/app/analyst-panel";
import { EventHistory } from "@/components/app/event-history";
import { SeverityBadge } from "@/components/app/severity-badge";
import { StateButtons } from "@/components/app/state-buttons";
import { StateBadge } from "@/components/app/state-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatUtc } from "@/lib/format";
import { cn } from "@/lib/utils";
import { explainIncident } from "@/server/services/analyst";
import { getIncident, parseIncidentId } from "@/server/services/incidents";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/incidents/[id]">): Promise<Metadata> {
  const n = parseIncidentId((await params).id);
  const d = n === null ? null : getIncident(n);
  return { title: d ? d.title : "Incident not found" };
}

export default async function IncidentPage({ params }: PageProps<"/incidents/[id]">) {
  const { id } = await params;
  const n = parseIncidentId(id);
  const d = n === null ? null : getIncident(n);
  if (!d) notFound();
  // Always rule-based (AC-S3-4, AC-S6-5): identical to the analyst's first step.
  const recommended = explainIncident(d).steps[0];

  return (
    <div className="space-y-4">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={d.severity} />
          <StateBadge state={d.state} testId="incident-state" />
        </div>
        <h1 className="text-2xl font-semibold break-words">{d.title}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-subtle tabular-nums">
          <span>Detected {formatUtc(d.detectedAt)}</span>
          <span className="hidden h-3 w-px bg-border-strong sm:block" aria-hidden="true" />
          <span data-testid="incident-updated">Last updated {formatUtc(d.updatedAt)}</span>
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="facts-title" className="surface min-w-0 p-4 sm:p-5">
          <h2 id="facts-title" className="sr-only">
            Incident facts
          </h2>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
            <dt className="label-meta">Affected device</dt>
            <dd className="min-w-0">
              <span className="data text-foreground">{d.device.hostname}</span>{" "}
              <span className="text-xs text-muted-foreground">{d.device.kind}</span>
            </dd>
            <dt className="label-meta">Device IP</dt>
            <dd data-testid="device-ip" className="data min-w-0 text-foreground">
              {d.device.ip}
            </dd>
            {d.device.os ? (
              <>
                <dt className="label-meta">Operating system</dt>
                <dd className="min-w-0 text-sm text-muted-foreground">{d.device.os}</dd>
              </>
            ) : null}
            <dt className="label-meta">Incident IP</dt>
            <dd data-testid="incident-ip" className="data min-w-0 text-foreground">
              {d.ip}
            </dd>
            <dt className="label-meta">Timestamp</dt>
            <dd className="data min-w-0 text-foreground">{formatUtc(d.detectedAt)}</dd>
          </dl>
        </section>

        <section aria-labelledby="recommended-title" className="surface min-w-0 space-y-2 p-4 sm:p-5">
          <h2 id="recommended-title" className="label-meta">
            Recommended action
          </h2>
          <div className="flex items-start gap-2">
            <ArrowRight className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p data-testid="recommended-action" className="min-w-0 text-base break-words">
              {recommended}
            </p>
          </div>
        </section>

        <aside className="min-w-0 space-y-4 self-start lg:sticky lg:top-20 lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <StateButtons id={d.id} state={d.state} />
          <Suspense fallback={<AnalystSkeleton />}>
            <AnalystPanel detail={d} />
          </Suspense>
        </aside>

        <div className="min-w-0">
          <EventHistory events={d.events} />
        </div>

        <div className="lg:col-start-1">
          <Link href="/" className={cn(buttonVariants({ variant: "ghost" }), "gap-1.5")}>
            <ArrowLeft aria-hidden="true" />
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
