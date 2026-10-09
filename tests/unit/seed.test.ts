import { and, count, eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { device, event, incident } from "@/server/db/schema";
import { getDashboard } from "@/server/services/dashboard";
import { seedDemo } from "@/server/seed/demo";

const NOW = Date.UTC(2026, 9, 9, 12, 0, 0);
const EXPECTED = { devices: 143, incidents: 12, events: 12482 };
const n = (t: typeof device | typeof event | typeof incident) => db.select({ n: count() }).from(t).get()!.n;

describe("seedDemo", () => {
  beforeAll(() => {
    seedDemo(db, NOW);
  });

  it("returns and stores the exact counts", () => {
    expect([n(device), n(incident), n(event)]).toEqual([143, 12, 12482]);
  });

  it("is idempotent", () => {
    expect(seedDemo(db, NOW)).toEqual(EXPECTED);
    expect([n(device), n(incident), n(event)]).toEqual([143, 12, 12482]);
  });

  it("yields the fresh KPIs", () => {
    expect(getDashboard().kpis).toEqual({ score: 87, critical: 2, warnings: 7, devices: 143, events: 12482 });
  });

  it("contains the example incidents and 24 auth failures on incident 1", () => {
    const rows = db.select().from(incident).all();
    const has = (title: string, severity: string) => rows.some((r) => r.title === title && r.severity === severity);
    expect(has("Multiple failed administrator logins", "critical")).toBe(true);
    expect(has("Suspicious IP connection detected", "high")).toBe(true);
    expect(has("Outdated software detected", "medium")).toBe(true);
    const failures = db.select().from(event).where(and(eq(event.incidentId, 1), eq(event.kind, "auth_failure"))).all();
    expect(failures).toHaveLength(24);
  });
});
