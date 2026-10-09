import { describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { event, incident } from "@/server/db/schema";
import { getDashboard } from "@/server/services/dashboard";

describe("getDashboard with no incidents", () => {
  it("returns an empty feed and a perfect score", () => {
    db.delete(event).run();
    db.delete(incident).run();
    const d = getDashboard();
    expect(d.incidents).toEqual([]);
    expect(d.kpis).toMatchObject({ score: 100, critical: 0, warnings: 0, events: 0 });
  });
});
