// Single source of security rules (score, severity, counters). Pure: no db/env imports.
export const SEVERITIES = ["critical", "high", "medium"] as const;
export type Severity = (typeof SEVERITIES)[number];
export const STATES = ["open", "investigating", "resolved"] as const;
export type IncidentState = (typeof STATES)[number];

export const SEVERITY_LABEL: Record<Severity, string> = { critical: "CRITICAL", high: "HIGH", medium: "MEDIUM" };
export const STATE_LABEL: Record<IncidentState, string> = {
  open: "Open",
  investigating: "Investigating",
  resolved: "Resolved",
};

export const SCORE_PENALTY: Record<Severity, number> = { critical: 3, high: 1, medium: 1 };
export const isActive = (s: IncidentState) => s !== "resolved";

type Scored = { severity: Severity; state: IncidentState };

export function securityScore(incidents: Scored[]): number {
  const penalty = incidents.reduce((sum, i) => sum + (isActive(i.state) ? SCORE_PENALTY[i.severity] : 0), 0);
  return Math.min(100, Math.max(0, Math.round(100 - penalty)));
}

export type ScoreBand = "strong" | "guarded" | "elevated" | "critical";
export const SCORE_BAND_LABEL: Record<ScoreBand, string> = {
  strong: "Strong",
  guarded: "Guarded",
  elevated: "Elevated",
  critical: "Critical",
};
/** 90-100 strong, 75-89 guarded, 50-74 elevated, 0-49 critical (DESIGN.md). */
export function scoreBand(score: number): ScoreBand {
  return score >= 90 ? "strong" : score >= 75 ? "guarded" : score >= 50 ? "elevated" : "critical";
}

export type Kpis = { score: number; critical: number; warnings: number; devices: number; events: number };

export function computeKpis(input: { incidents: Scored[]; deviceCount: number; eventCount: number }): Kpis {
  const active = input.incidents.filter((i) => isActive(i.state));
  return {
    score: securityScore(input.incidents),
    critical: active.filter((i) => i.severity === "critical").length,
    warnings: active.filter((i) => i.severity !== "critical").length,
    devices: input.deviceCount,
    events: input.eventCount,
  };
}

export type SortableIncident = { id: number; severity: Severity; state: IncidentState; detectedAt: number };

/** Active before resolved; critical > high > medium; newest first; higher id first. */
export function compareIncidents(a: SortableIncident, b: SortableIncident): number {
  return (
    Number(!isActive(a.state)) - Number(!isActive(b.state)) ||
    SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) ||
    b.detectedAt - a.detectedAt ||
    b.id - a.id
  );
}
