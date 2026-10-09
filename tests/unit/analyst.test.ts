import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { seedDemo } from "@/server/seed/demo";
import { explainIncident } from "@/server/analyst/explain";
import { getAnalystReport } from "@/server/services/analyst";
import { getIncident, setIncidentState, type IncidentDetail } from "@/server/services/incidents";

const NOW = Date.UTC(2026, 9, 9, 12, 0, 0);

describe("analyst rule engine", () => {
  beforeAll(() => {
    seedDemo(db, NOW);
  });

  it.each(Array.from({ length: 12 }, (_, i) => i + 1))("incident %i: complete, specific explanation", (id) => {
    const d = getIncident(id)!;
    const r = explainIncident(d);
    expect(r.summary.length).toBeGreaterThan(0);
    expect(r.whyItMatters.length).toBeGreaterThan(0);
    expect(r.steps.length).toBeGreaterThanOrEqual(1);
    expect(r.summary).toContain(d.device.hostname);
    expect(r.summary).toContain(d.ip);
  });

  it("incident 1 mentions 24 failed logins; incident 5 counts the 40 blocked scans", () => {
    expect(explainIncident(getIncident(1)!).summary).toContain("24 failed");
    expect(explainIncident(getIncident(5)!).summary).toContain("40 connections");
  });

  it("is deterministic", () => {
    const d = getIncident(1)!;
    expect(explainIncident(d)).toEqual(explainIncident(d));
  });

  it("unknown type gets a generic non-empty explanation", () => {
    const d: IncidentDetail = { ...getIncident(1)!, type: "unknown_type", events: [] };
    const r = explainIncident(d);
    expect(r.summary).toContain("nw-dc-01");
    expect(r.whyItMatters).not.toBe("");
    expect(r.steps.length).toBeGreaterThanOrEqual(1);
  });

  it("investigating appends the status sentence", () => {
    expect(explainIncident(getIncident(2)!).summary).toContain("It is currently under investigation.");
  });

  it("resolved incidents start resolved and urge no containment", () => {
    setIncidentState(1, "resolved", NOW + 1000);
    const r = explainIncident(getIncident(1)!);
    expect(r.summary.startsWith("This incident has been resolved.")).toBe(true);
    for (const s of r.steps) expect(s).not.toMatch(/immediately|isolate|block/i);
    setIncidentState(1, "open", NOW + 2000);
  });

  it("recommended action (steps[0]) is the rule engine's, via getAnalystReport", async () => {
    const d = getIncident(1)!;
    const r = await getAnalystReport(d);
    expect(r.label).toBe("Rule-based");
    expect(r.steps[0]).toBe(explainIncident(d).steps[0]);
  });
});
