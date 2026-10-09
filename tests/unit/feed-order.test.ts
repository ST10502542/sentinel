import { describe, expect, it } from "vitest";
import { compareIncidents, type SortableIncident } from "@/server/domain/security";

describe("compareIncidents", () => {
  it("orders active first, then severity, then newest, then id desc", () => {
    const items: SortableIncident[] = [
      { id: 1, severity: "critical", state: "resolved", detectedAt: 900 },
      { id: 2, severity: "medium", state: "open", detectedAt: 500 },
      { id: 3, severity: "high", state: "investigating", detectedAt: 100 },
      { id: 4, severity: "high", state: "open", detectedAt: 300 },
      { id: 5, severity: "critical", state: "open", detectedAt: 200 },
      { id: 6, severity: "high", state: "open", detectedAt: 300 },
    ];
    expect([...items].sort(compareIncidents).map((i) => i.id)).toEqual([5, 6, 4, 3, 2, 1]);
  });
});
