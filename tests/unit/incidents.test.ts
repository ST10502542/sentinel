import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { device, event, incident } from "@/server/db/schema";
import { setIncidentStateAction } from "@/server/actions/incidents";
import { getDashboard } from "@/server/services/dashboard";
import { getIncident, parseIncidentId, setIncidentState } from "@/server/services/incidents";
import { seedDemo } from "@/server/seed/demo";

const NOW = Date.UTC(2026, 9, 9, 12, 0, 0);

describe("parseIncidentId", () => {
  it("accepts plain positive ints", () => expect(parseIncidentId("1")).toBe(1));
  it.each(["abc", "0", "-1", "1.5", "01", "9999999999", ""])("rejects %j", (s) => {
    expect(parseIncidentId(s)).toBeNull();
  });
});

describe("getIncident", () => {
  beforeAll(() => {
    seedDemo(db, NOW);
  });

  it("returns incident 1 with device and ordered events", () => {
    const d = getIncident(1)!;
    expect(d.device).toMatchObject({ hostname: "nw-dc-01", ip: "10.10.0.10" });
    expect(d.ip).toBe("203.0.113.45");
    expect(d.events).toHaveLength(25);
    const times = d.events.map((e) => e.occurredAt);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(d.events.filter((e) => e.kind === "auth_failure")).toHaveLength(24);
  });

  it("returns null for an unknown id", () => expect(getIncident(9999)).toBeNull());

  it("returns empty events for an incident without events", () => {
    db.insert(incident)
      .values({ id: 500, type: "x", severity: "medium", title: "t", deviceId: 1, ip: "10.0.0.1", detectedAt: NOW, state: "open", updatedAt: NOW })
      .run();
    expect(getIncident(500)!.events).toEqual([]);
    db.delete(incident).where(eq(incident.id, 500)).run();
  });

  it("returns a device with null os", () => {
    const d = getIncident(9)!;
    expect(d.device).toMatchObject({ hostname: "nw-print-01", os: null });
  });
});

describe("setIncidentState", () => {
  const kpis = () => getDashboard().kpis;
  beforeAll(() => {
    db.delete(event).run();
    db.delete(incident).run();
    db.delete(device).run();
    seedDemo(db, NOW);
  });

  it("resolve critical, reopen, high, no-op, not found", () => {
    const t1 = NOW + 1000;
    expect(setIncidentState(1, "resolved", t1)).toEqual({ id: 1, state: "resolved", updatedAt: t1, changed: true });
    expect(kpis()).toEqual({ score: 90, critical: 1, warnings: 7, devices: 143, events: 12482 });
    setIncidentState(1, "open", t1);
    expect(kpis().score).toBe(87);
    setIncidentState(3, "resolved", t1);
    expect(kpis()).toMatchObject({ score: 88, warnings: 6, events: 12482 });
    setIncidentState(3, "open", t1);
    const before = kpis();
    expect(setIncidentState(2, "open", t1).changed).toBe(true);
    expect(kpis()).toEqual(before);
    const again = setIncidentState(2, "open", t1 + 5000);
    expect(again).toMatchObject({ changed: false, updatedAt: t1 });
    expect(() => setIncidentState(9999, "open")).toThrow(/Not found/);
  });

  it("rapid sequence ends open", () => {
    for (const s of ["open", "investigating", "resolved", "open"] as const) setIncidentState(4, s);
    expect(getIncident(4)!.state).toBe("open");
  });

  it("action validates and maps errors", async () => {
    const before = getIncident(1)!.state;
    const bad = await setIncidentStateAction({ id: 1, state: "closed" as never });
    expect(bad).toMatchObject({ ok: false, error: { code: "VALIDATION" } });
    expect(await setIncidentStateAction({ id: 9999, state: "open" })).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
    expect(getIncident(1)!.state).toBe(before);
    expect(await setIncidentStateAction({ id: 1, state: "open" })).toMatchObject({ ok: true, data: { changed: false } });
  });
});
