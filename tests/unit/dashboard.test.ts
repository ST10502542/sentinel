import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { device, event, incident } from "@/server/db/schema";
import { computeKpis } from "@/server/domain/security";
import { getDashboard } from "@/server/services/dashboard";
import { seedDemo } from "@/server/seed/demo";

const NOW = Date.UTC(2026, 9, 9, 12, 0, 0);

describe("getDashboard", () => {
  beforeAll(() => {
    seedDemo(db, NOW);
  });

  it("counts an inserted device", () => {
    db.insert(device).values({ hostname: "nw-test-01", kind: "server", ip: "10.99.0.1", os: null }).run();
    expect(getDashboard().kpis.devices).toBe(144);
    db.delete(device).where(eq(device.hostname, "nw-test-01")).run();
  });

  it("recomputes when an incident is resolved", () => {
    db.update(incident).set({ state: "resolved" }).where(eq(incident.id, 1)).run();
    const k = getDashboard().kpis;
    expect([k.score, k.critical]).toEqual([90, 1]);
    db.update(incident).set({ state: "open" }).where(eq(incident.id, 1)).run();
    expect(getDashboard().kpis.score).toBe(87);
  });

  it("kpis equal computeKpis over db rows", () => {
    const rows = db.select().from(incident).all();
    expect(getDashboard().kpis).toEqual(computeKpis({ incidents: rows, deviceCount: db.select().from(device).all().length, eventCount: db.select().from(event).all().length }));
  });

  it("returns the feed sorted, critical active first", () => {
    const { incidents } = getDashboard();
    expect(incidents).toHaveLength(12);
    expect(incidents[0]).toMatchObject({ severity: "critical", deviceHostname: expect.any(String) });
    expect(incidents[0].state).not.toBe("resolved");
  });
});
