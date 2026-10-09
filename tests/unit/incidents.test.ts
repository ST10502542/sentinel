import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { incident } from "@/server/db/schema";
import { getIncident, parseIncidentId } from "@/server/services/incidents";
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
