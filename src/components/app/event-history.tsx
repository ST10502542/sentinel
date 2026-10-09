import { History } from "lucide-react";
import { formatUtc } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { IncidentDetail } from "@/server/services/incidents";

export function EventHistory({ events }: { events: IncidentDetail["events"] }) {
  return (
    <section aria-labelledby="event-history-title" className="surface p-4 sm:p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="event-history-title" className="text-lg font-semibold">
          Event history
        </h2>
        <p className="data text-muted-foreground">
          {events.length} {events.length === 1 ? "event" : "events"}
        </p>
      </div>
      {events.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <History className="size-4 shrink-0 text-subtle" aria-hidden="true" />
          No events recorded
        </p>
      ) : (
        <ol>
          {events.map((e, idx) => (
            <li
              key={e.id}
              data-testid="event-row"
              className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 py-2 md:grid-cols-[11.5rem_1rem_minmax(0,1fr)]"
            >
              <time
                dateTime={new Date(e.occurredAt).toISOString()}
                className="col-start-2 row-start-1 font-mono text-xs leading-5 whitespace-nowrap text-subtle tabular-nums md:col-start-1"
              >
                {formatUtc(e.occurredAt)}
              </time>
              <div aria-hidden="true" className="relative col-start-1 row-span-2 row-start-1 -my-2 md:col-start-2 md:row-span-1">
                <span
                  className={cn(
                    "absolute left-1/2 w-px -translate-x-1/2 bg-border-strong",
                    idx === 0 ? "top-[1.125rem]" : "top-0",
                    idx === events.length - 1 ? "bottom-[calc(100%-1.125rem)]" : "bottom-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute top-3.5 left-1/2 size-[9px] -translate-x-1/2 rounded-full border-2 bg-card",
                    idx === 0 ? "border-primary" : "border-border-strong",
                  )}
                />
              </div>
              <p className="col-start-2 row-start-2 min-w-0 text-sm break-words md:col-start-3 md:row-start-1">
                {e.message}
                {e.sourceIp && !e.message.includes(e.sourceIp) ? <span className="data text-muted-foreground"> {e.sourceIp}</span> : null}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
