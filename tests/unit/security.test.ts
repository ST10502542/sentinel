import { describe, expect, it } from "vitest";
import { compareIncidents, computeKpis, scoreBand, securityScore, type IncidentState, type Severity } from "@/server/domain/security";

const mk = (severity: Severity, state: IncidentState, n = 1) => Array.from({ length: n }, () => ({ severity, state }));

describe("securityScore", () => {
  const seedShaped = [...mk("critical", "open", 1), ...mk("critical", "investigating", 1), ...mk("high", "open", 3),
    ...mk("high", "investigating", 1), ...mk("medium", "open", 2), ...mk("medium", "investigating", 1),
    ...mk("critical", "resolved"), ...mk("high", "resolved"), ...mk("medium", "resolved")];

  it("is 87 for the seed-shaped set", () => expect(securityScore(seedShaped)).toBe(87));
  it("is 100 with no active incidents", () => expect(securityScore(mk("critical", "resolved", 5))).toBe(100));
  it("clamps at 0", () => expect(securityScore(mk("critical", "open", 40))).toBe(0));
  it("counts investigating as active", () => expect(securityScore(mk("high", "investigating"))).toBe(99));
});

describe("computeKpis", () => {
  it("splits critical and warnings among active incidents", () => {
    const incidents = [...mk("critical", "open", 2), ...mk("high", "open", 4), ...mk("medium", "investigating", 3), ...mk("critical", "resolved")];
    expect(computeKpis({ incidents, deviceCount: 143, eventCount: 12482 })).toEqual({
      score: 87, critical: 2, warnings: 7, devices: 143, events: 12482,
    });
  });
});

describe("scoreBand", () => {
  it.each([[100, "strong"], [90, "strong"], [89, "guarded"], [87, "guarded"], [75, "guarded"], [74, "elevated"], [50, "elevated"], [49, "critical"], [0, "critical"]])(
    "%i -> %s", (score, band) => expect(scoreBand(score)).toBe(band));
});

describe("compareIncidents", () => {
  it("orders active, severity, newest, id", () => {
    const rows = [
      { id: 1, severity: "critical", state: "resolved", detectedAt: 9 },
      { id: 2, severity: "medium", state: "open", detectedAt: 1 },
      { id: 3, severity: "critical", state: "open", detectedAt: 1 },
      { id: 4, severity: "high", state: "open", detectedAt: 5 },
      { id: 5, severity: "high", state: "open", detectedAt: 5 },
    ] as const;
    expect([...rows].sort(compareIncidents).map((r) => r.id)).toEqual([3, 5, 4, 2, 1]);
  });
});
