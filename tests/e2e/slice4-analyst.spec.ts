import path from "node:path";
import Database from "better-sqlite3";
import { expect, test } from "@playwright/test";

// SLICE-4 acceptance: AI Security Analyst (S5, AC-S5-1..8), Local AI off path (AC-S6-1/3/5), AC-S3-4.
// Server runs with ASSISTANT_LLM=off. Local AI success/rejection paths are unit-tested with mocked fetch
// (tests/unit/slice4-local-ai.test.ts): no real Ollama is used anywhere.
const dbFile = path.resolve(process.cwd(), "data/e2e.db");
function withDb<T>(fn: (d: Database.Database) => T): T {
  const d = new Database(dbFile);
  d.pragma("busy_timeout = 5000");
  try {
    return fn(d);
  } finally {
    d.close();
  }
}
const info = (id: number) =>
  withDb(
    (d) =>
      d
        .prepare("select i.state, i.ip, dv.hostname from incident i join device dv on dv.id=i.device_id where i.id=?")
        .get(id) as { state: string; ip: string; hostname: string },
  );

type XssWindow = { __xss?: number };

test.describe("SLICE-4 AI Security Analyst", () => {
  test("AC-S5-1/2/S6-1: three parts, labelled Rule-based, no external requests", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      if (!r.url().startsWith("http://localhost:3107")) external.push(r.url());
    });
    await page.goto("/incidents/1");
    const panel = page.getByTestId("analyst-panel");
    for (const h of ["What happened", "Why it matters", "Recommended steps"]) {
      await expect(panel.getByRole("heading", { name: h })).toBeVisible();
    }
    await expect(page.getByTestId("analyst-engine")).toHaveText("Rule-based");
    expect(await page.getByTestId("analyst-step").count()).toBeGreaterThanOrEqual(1);
    expect(external).toEqual([]);
  });

  test("AC-S5-3/4/S3-4/S6-3/S6-5: every seeded incident is specific, has steps, recommended action = step 1, Rule-based", async ({ page }) => {
    for (let id = 1; id <= 12; id++) {
      const { hostname, ip } = info(id);
      await page.goto(`/incidents/${id}`);
      const panel = page.getByTestId("analyst-panel");
      await expect(panel).toContainText(hostname);
      await expect(panel).toContainText(ip);
      await expect(page.getByTestId("analyst-engine")).toHaveText("Rule-based");
      const rec = (await page.getByTestId("recommended-action").innerText()).trim();
      expect(rec.length).toBeGreaterThan(0);
      expect(await page.getByTestId("analyst-step").first().innerText()).toContain(rec);
    }
  });

  test("AC-S5-3: failed-logins explanation reflects the event history (24 attempts)", async ({ page }) => {
    await page.goto("/incidents/1");
    await expect(page.getByTestId("analyst-panel")).toContainText("24 failed");
    expect(await page.getByTestId("event-row").count()).toBeGreaterThanOrEqual(24);
  });

  test("AC-S5-5: same data renders the same analyst text twice", async ({ page }) => {
    const text = async () => {
      await page.goto("/incidents/3");
      return page.getByTestId("analyst-panel").innerText();
    };
    expect(await text()).toBe(await text());
  });

  test("AC-S5-7: seeded Resolved incident says resolved and urges no containment", async ({ page }) => {
    const id = withDb((d) => (d.prepare("select id from incident where state='resolved' order by id limit 1").get() as { id: number }).id);
    await page.goto(`/incidents/${id}`);
    await expect(page.getByTestId("analyst-panel")).toContainText("This incident has been resolved.");
    const steps = (await page.getByTestId("analyst-step").allInnerTexts()).join(" ");
    expect(steps).not.toMatch(/immediately|isolate|block/i);
  });

  test("AC-S5-6/S5-8: unknown type gets generic text; markup in stored text shown as text, not executed", async ({ page }) => {
    const evil = '<img src=x onerror="window.__xss=1">';
    const script = "<script>window.__xss=1</script>";
    withDb((d) => {
      d.prepare("insert into device (id, hostname, kind, ip, os) values (9001, ?, 'server', '10.10.9.9', null)").run(evil);
      d.prepare(
        "insert into incident (id, type, severity, title, device_id, ip, detected_at, state, updated_at) values (9001, 'totally_new_type', 'high', ?, 9001, '203.0.113.99', 1760000000000, 'open', 1760000000000)",
      ).run(script);
      d.prepare("insert into event (incident_id, device_id, occurred_at, kind, message, source_ip) values (9001, 9001, 1760000000000, 'x', ?, null)").run(script);
    });
    try {
      await page.goto("/incidents/9001");
      const panel = page.getByTestId("analyst-panel");
      await expect(panel).toBeVisible();
      await expect(panel).toContainText(evil); // literal text, not an element
      expect(await page.getByTestId("analyst-step").count()).toBeGreaterThanOrEqual(1);
      expect(await page.evaluate(() => (window as unknown as XssWindow).__xss)).toBeUndefined();
      expect(await page.locator("main img[src='x']").count()).toBe(0);
      await page.goto("/");
      expect(await page.evaluate(() => (window as unknown as XssWindow).__xss)).toBeUndefined();
    } finally {
      withDb((d) => {
        d.prepare("delete from event where incident_id=9001").run();
        d.prepare("delete from incident where id=9001").run();
        d.prepare("delete from device where id=9001").run();
      });
    }
  });

  test("failure: unknown incident shows not found and no analyst panel", async ({ page }) => {
    await page.goto("/incidents/9999");
    await expect(page.getByText("Incident not found")).toBeVisible();
    await expect(page.getByTestId("analyst-panel")).toHaveCount(0);
  });
});
