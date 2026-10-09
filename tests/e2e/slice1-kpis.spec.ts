import path from "node:path";
import Database from "better-sqlite3";
import { expect, test, type Page } from "@playwright/test";

// Mutates the e2e DB from outside the app, then checks the rendered page. Always restores.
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

async function kpis(page: Page) {
  await page.goto("/");
  const t = async (id: string) => (await page.getByTestId(id).innerText()).replace(/\s+/g, "");
  return [await t("kpi-score"), await t("kpi-critical"), await t("kpi-warnings"), await t("kpi-devices"), await t("kpi-events")];
}

test.describe.configure({ mode: "serial" });

test("AC-S1-1/7: fresh seed numbers and simulated label", async ({ page }) => {
  expect(await kpis(page)).toEqual(["87/100", "2", "7", "143", "12,482"]);
  await expect(page.getByText(/Simulated data/).first()).toBeVisible();
  await expect(page.getByText(/Northwind Dynamics/).first()).toBeVisible();
});

test("AC-S1-2/6: adding a device changes only Devices Protected", async ({ page }) => {
  withDb((d) => d.prepare("insert into device (hostname, kind, ip) values ('qa-extra-01','server','10.99.9.9')").run());
  try {
    expect(await kpis(page)).toEqual(["87/100", "2", "7", "144", "12,482"]);
  } finally {
    withDb((d) => d.prepare("delete from device where hostname='qa-extra-01'").run());
  }
  expect((await kpis(page))[3]).toBe("143");
});

test("AC-S1-2/3/4/6: resolving critical then high incident updates score/counters, not devices/events", async ({ page }) => {
  const state = (id: number, s: string) => withDb((d) => d.prepare("update incident set state=? where id=?").run(s, id));
  try {
    state(1, "resolved");
    expect(await kpis(page)).toEqual(["90/100", "1", "7", "143", "12,482"]);
    state(3, "resolved");
    expect(await kpis(page)).toEqual(["91/100", "1", "6", "143", "12,482"]);
    state(1, "investigating"); // still active
    expect((await kpis(page)).slice(0, 3)).toEqual(["88/100", "2", "6"]);
  } finally {
    state(1, "open");
    state(3, "open");
  }
  expect(await kpis(page)).toEqual(["87/100", "2", "7", "143", "12,482"]);
});

test("AC-S1-5: score clamps at 0 and is 100 with nothing active", async ({ page }) => {
  const saved = withDb((d) => d.prepare("select id, state from incident").all() as { id: number; state: string }[]);
  try {
    withDb((d) => d.prepare("update incident set state='resolved'").run());
    expect((await kpis(page)).slice(0, 3)).toEqual(["100/100", "0", "0"]);
    withDb((d) => {
      const dev = d.prepare("select id from device limit 1").get() as { id: number };
      const cols = (d.prepare("pragma table_info(incident)").all() as { name: string; notnull: number; dflt_value: unknown }[]);
      const base = d.prepare("select * from incident where id=1").get() as Record<string, unknown>;
      const names = cols.map((c) => c.name).filter((n) => n !== "id");
      const ins = d.prepare(`insert into incident (${names.join(",")}) values (${names.map((n) => "@" + n).join(",")})`);
      for (let i = 0; i < 40; i++) ins.run({ ...base, state: "open", severity: "critical", device_id: dev.id });
    });
    expect((await kpis(page))[0]).toBe("0/100");
  } finally {
    withDb((d) => {
      d.prepare("delete from incident where id>12").run();
      for (const r of saved) d.prepare("update incident set state=? where id=?").run(r.state, r.id);
    });
  }
  expect((await kpis(page)).slice(0, 3)).toEqual(["87/100", "2", "7"]);
});

test("failure: unknown route shows not-found, not a stack trace", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText(/at .*\.(ts|js)x?:\d+/)).toHaveCount(0);
});
