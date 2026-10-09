import { Activity, OctagonAlert, Server, ShieldAlert, ShieldCheck, ShieldX, TriangleAlert } from "lucide-react";
import type { ComponentType } from "react";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SCORE_BAND_LABEL, scoreBand, type Kpis, type ScoreBand } from "@/server/domain/security";

const RING_R = 52;
const RING_C = 2 * Math.PI * RING_R;

const BAND_STYLE: Record<ScoreBand, { stroke: string; text: string; Icon: ComponentType<{ className?: string }> }> = {
  strong: { stroke: "stroke-resolved", text: "text-resolved", Icon: ShieldCheck },
  guarded: { stroke: "stroke-primary", text: "text-primary", Icon: ShieldCheck },
  elevated: { stroke: "stroke-medium", text: "text-medium", Icon: ShieldAlert },
  critical: { stroke: "stroke-critical", text: "text-critical", Icon: ShieldX },
};

function ScoreTile({ score }: { score: number }) {
  const band = scoreBand(score);
  const { stroke, text, Icon } = BAND_STYLE[band];
  return (
    <div className="surface col-span-2 flex min-h-28 items-center gap-5 p-4 sm:p-5 md:col-span-4 xl:col-span-1">
      <svg viewBox="0 0 120 120" className="size-22 shrink-0 sm:size-28" aria-hidden="true">
        <circle cx="60" cy="60" r={RING_R} fill="none" strokeWidth="8" className="stroke-border-strong dark:stroke-border" />
        <circle
          cx="60"
          cy="60"
          r={RING_R}
          fill="none"
          strokeWidth="8"
          strokeLinecap="butt"
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C * (1 - score / 100)}
          transform="rotate(-90 60 60)"
          className={cn("animate-score-draw", stroke)}
          style={{ "--arc-len": RING_C } as React.CSSProperties}
        />
      </svg>
      <div className="min-w-0">
        <p className="label-meta">Security Score</p>
        <p data-testid="kpi-score" className="mt-1 text-4xl leading-none font-semibold tracking-tight tabular-nums">
          {score}
          <span className="text-lg font-medium text-muted-foreground">/100</span>
        </p>
        <p className={cn("mt-2 flex items-center gap-1.5 text-xs font-medium", text)}>
          <Icon className="size-4" aria-hidden="true" />
          {SCORE_BAND_LABEL[band]}
        </p>
      </div>
    </div>
  );
}

function CounterTile(props: {
  label: string;
  testId: string;
  value: number;
  Icon: ComponentType<{ className?: string }>;
  tone?: "text-critical" | "text-high";
  note: string;
}) {
  const hot = props.tone && props.value > 0;
  return (
    <div className="surface flex min-h-28 min-w-0 flex-col gap-3 p-4 sm:p-5">
      <div className="flex min-h-8 items-start justify-between gap-2">
        <p className="label-meta">{props.label}</p>
        <props.Icon className={cn("mt-0.5 size-4 shrink-0", hot ? props.tone : "text-subtle")} aria-hidden="true" />
      </div>
      <p data-testid={props.testId} className={cn("text-3xl leading-none font-semibold tracking-tight tabular-nums", hot && props.tone)}>
        {formatCount(props.value)}
      </p>
      <p className="mt-auto text-xs font-medium text-muted-foreground">{props.note}</p>
    </div>
  );
}

export function KpiCards({ kpis }: { kpis: Kpis }) {
  return (
    <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
      <ScoreTile score={kpis.score} />
      <CounterTile label="Critical Threats" testId="kpi-critical" value={kpis.critical} Icon={OctagonAlert} tone="text-critical" note="unresolved" />
      <CounterTile label="Warnings" testId="kpi-warnings" value={kpis.warnings} Icon={TriangleAlert} tone="text-high" note="high + medium" />
      <CounterTile label="Devices Protected" testId="kpi-devices" value={kpis.devices} Icon={Server} note="monitored" />
      <CounterTile label="Events Analysed" testId="kpi-events" value={kpis.events} Icon={Activity} note="all time" />
    </section>
  );
}
