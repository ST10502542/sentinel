import { ChevronRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { SeverityBadge } from "@/components/app/severity-badge";
import { StateBadge } from "@/components/app/state-badge";
import { formatUtc } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FeedItem } from "@/server/services/dashboard";

export function IncidentFeed({ items }: { items: FeedItem[] }) {
  if (items.length === 0) {
    return (
      <div className="surface flex items-start gap-3 p-5">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-resolved" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">No incidents recorded.</p>
          <p className="text-sm text-muted-foreground">New detections will appear here.</p>
        </div>
      </div>
    );
  }
  return (
    <ul className="surface divide-y divide-border overflow-hidden">
      {items.map((i) => (
        <li key={i.id} data-testid="incident-row">
          <Link
            href={`/incidents/${i.id}`}
            className={cn(
              "group grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors duration-150 hover:bg-muted focus-visible:-outline-offset-2 md:grid-cols-[6rem_minmax(0,1fr)_auto_7.25rem_1rem]",
              i.severity === "critical" && i.state !== "resolved" && "shadow-[inset_2px_0_0_var(--critical)]",
            )}
          >
            <SeverityBadge severity={i.severity} className="col-start-1 row-start-1" />
            <StateBadge state={i.state} className="col-start-2 row-start-1 justify-self-end md:col-start-4" />
            <div className="col-span-2 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
              <p className={cn("text-sm font-semibold break-words", i.state === "resolved" ? "text-muted-foreground" : "text-foreground")}>
                {i.title}
              </p>
              <p className="data text-muted-foreground">{i.deviceHostname}</p>
            </div>
            <time
              dateTime={new Date(i.detectedAt).toISOString()}
              className="col-span-2 row-start-3 font-mono text-xs whitespace-nowrap text-subtle tabular-nums group-hover:text-muted-foreground md:col-span-1 md:col-start-3 md:row-start-1"
            >
              {formatUtc(i.detectedAt)}
            </time>
            <ChevronRight className="hidden size-4 text-subtle md:col-start-5 md:row-start-1 md:block" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
