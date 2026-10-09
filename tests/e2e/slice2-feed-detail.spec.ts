import path from "node:path";
import Database from "better-sqlite3";
import { expect, test } from "@playwright/test";

// SLICE-2 acceptance: incident feed (S2) + incident detail (S3, minus AC-S3-4 which lands in SLICE-4).
// DB-mutating tests restore the e2e DB in finally blocks.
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

function cloneIncident(d: Database.Database, over: Record<string, unknown>): number {
  const base = d.prepare("select * from incident where id=3").get() as Record<string, unknown>;
  const names = Object.keys(base).filter((n) => n !== "id");
  const r = d
    .prepare(`insert into incident (${names.join(",")}) values (${names.map((n) => "@" + n).join(",")})`)
    .run({ ...base, ...over });
  return Number(r.lastInsertRowid);
}

const SEV = { CRITICAL: 0, HIGH: 1, MEDIUM: 2 } as const;

test.describe.configure({ mode: "serial" });

test("AC-S2-1/3: every row shows severity word, title, device, UTC timestamp and state", async ({ page }) => {
  await page.goto("/");
  const rows = page.getByTestId("incident-row");
  await expect(rows).toHaveCount(12);
  for (const row of await rows.all()) {
    await expect(row).toContainText(/CRITICAL|HIGH|MEDIUM/);
    await expect(row.locator("time")).toContainText(/UTC$/);
    await expect(row).toContainText(/Open|Investigating|Resolved/);
    await expect(row.locator("p").nth(0)).not.toBeEmpty();
    await expect(row.locator("p").nth(1)).toContainText(/\S/); // device hostname
  }
  const first = rows.filter({ hasText: "Multiple failed administrator logins" });
  await expect(first).toContainText("nw-dc-01");
});

test("AC-S2-2: the three idea examples exist with the right severity", async ({ page }) => {
  await page.goto("/");
  const rows = page.getByTestId("incident-row");
  await expect(rows.filter({ hasText: "Multiple failed administrator logins" }).first()).toContainText("CRITICAL");
  await expect(rows.filter({ hasText: "Suspicious IP connection detected" }).first()).toContainText("HIGH");
  await expect(rows.filter({ hasText: "Outdated software detected" }).first()).toContainText("MEDIUM");
});

test("AC-S2-4: rendered order is unresolved first, then severity, then newest first", async ({ page }) => {
  await page.goto("/");
  const items = await page.getByTestId("incident-row").evaluateAll((els) =>
    els.map((e) => ({
      text: e.textContent ?? "",
      t: Date.parse(e.querySelector("time")!.getAttribute("datetime")!),
    })),
  );
  const parsed = items.map((i) => ({
    sev: SEV[(i.text.match(/CRITICAL|HIGH|MEDIUM/) as RegExpMatchArray)[0] as keyof typeof SEV],
    resolved: /Resolved/.test(i.text),
    t: i.t,
  }));
  expect(parsed.some((p) => p.resolved)).toBe(true);
  for (let i = 1; i < parsed.length; i++) {
    const a = parsed[i - 1];
    const b = parsed[i];
    const ka = [a.resolved ? 1 : 0, a.sev, -a.t];
    const kb = [b.resolved ? 1 : 0, b.sev, -b.t];
    const cmp = ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2];
    expect(cmp, `row ${i - 1} must sort before row ${i}`).toBeLessThanOrEqual(0);
  }
});

test("AC-S2-5: each row links to its own incident (click)", async ({ page }) => {
  await page.goto("/");
  const row = page.getByTestId("incident-row").filter({ hasText: "Suspicious IP connection detected" }).first();
  const title = "Suspicious IP connection detected";
  const href = await row.getByRole("link").getAttribute("href");
  expect(href).toMatch(/^\/incidents\/\d+$/);
  await row.getByRole("link").click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
});

test("AC-S2-6: empty feed shows empty state and KPIs 100/100, 0, 0", async ({ page }) => {
  const saved = withDb((d) => ({
    incidents: d.prepare("select * from incident").all() as Record<string, unknown>[],
    events: d.prepare("select * from event where incident_id is not null").all() as Record<string, unknown>[],
  }));
  try {
    withDb((d) => {
      d.prepare("delete from event where incident_id is not null").run();
      d.prepare("delete from incident").run();
    });
    await page.goto("/");
    await expect(page.getByTestId("incident-row")).toHaveCount(0);
    await expect(page.getByText("No incidents recorded")).toBeVisible();
    await expect(page.getByTestId("kpi-score")).toHaveText("100/100");
    await expect(page.getByTestId("kpi-critical")).toHaveText("0");
    await expect(page.getByTestId("kpi-warnings")).toHaveText("0");
  } finally {
    withDb((d) => {
      d.pragma("foreign_keys = OFF");
      const ins = (table: string, rows: Record<string, unknown>[]) => {
        if (!rows.length) return;
        const names = Object.keys(rows[0]);
        const st = d.prepare(`insert into ${table} (${names.join(",")}) values (${names.map((n) => "@" + n).join(",")})`);
        d.transaction(() => rows.forEach((r) => st.run(r)))();
      };
      ins("incident", saved.incidents);
      ins("event", saved.events);
    });
  }
  await page.goto("/");
  await expect(page.getByTestId("incident-row")).toHaveCount(12);
  await expect(page.getByTestId("kpi-score")).toHaveText("87/100");
});

test("AC-S3-1/2/3/5: detail has all facts; events oldest first with timestamp and description; stable URL", async ({ page }) => {
  await page.goto("/incidents/1");
  await expect(page.getByRole("heading", { level: 1, name: "Multiple failed administrator logins" })).toBeVisible();
  await expect(page.getByText("CRITICAL").first()).toBeVisible();
  await expect(page.getByText("nw-dc-01").first()).toBeVisible();
  await expect(page.getByTestId("device-ip")).toHaveText("10.10.0.10");
  await expect(page.getByTestId("incident-ip")).toHaveText("203.0.113.45");
  await expect(page.getByText(/Open|Investigating|Resolved/).first()).toBeVisible();
  await expect(page.getByTestId("incident-updated")).toContainText("UTC");

  const rows = page.getByTestId("event-row");
  expect(await rows.count()).toBeGreaterThanOrEqual(24);
  const stamps = await rows.evaluateAll((els) => els.map((e) => Date.parse(e.querySelector("time")!.getAttribute("datetime")!)));
  expect(stamps).toEqual([...stamps].sort((a, b) => a - b));
  for (const row of await rows.all()) {
    await expect(row.locator("time")).toContainText("UTC");
    await expect(row.locator("p")).toContainText(/\S/);
  }
  // multiple failed-login events (AC-S3-3)
  expect(await rows.filter({ hasText: /fail/i }).count()).toBeGreaterThanOrEqual(2);

  // direct load of the same URL shows the same incident (AC-S3-5)
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Multiple failed administrator logins" })).toBeVisible();
});

test("AC-S3-5: feed row and its direct URL agree for every incident", async ({ page }) => {
  await page.goto("/");
  const pairs = await page.getByTestId("incident-row").evaluateAll((els) =>
    els.map((e) => ({ href: e.querySelector("a")!.getAttribute("href")!, title: e.querySelector("p")!.textContent! })),
  );
  expect(new Set(pairs.map((p) => p.href)).size).toBe(12);
  for (const p of pairs) {
    await page.goto(p.href);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title);
  }
});

test("AC-S3-6: nonexistent and malformed ids show not-found, no stack trace", async ({ page }) => {
  for (const bad of ["9999", "abc", "0", "-1", "1.5", "01", "99999999999999"]) {
    const res = await page.goto(`/incidents/${bad}`);
    expect(res?.status(), bad).toBeLessThan(500); // 200 with loading.tsx streaming; AC requires page, not status
    await expect(page.getByRole("heading", { name: "Incident not found" }), bad).toBeVisible();
    await expect(page.getByText(/at .*\.(ts|js)x?:\d+|Error:/)).toHaveCount(0);
  }
});

test("AC-S3-7: incident with no events shows 'No events recorded'", async ({ page }) => {
  const id = withDb((d) => cloneIncident(d, { title: "QA no-events incident" }));
  try {
    await page.goto(`/incidents/${id}`);
    await expect(page.getByRole("heading", { level: 1, name: "QA no-events incident" })).toBeVisible();
    await expect(page.getByText("No events recorded")).toBeVisible();
    await expect(page.getByTestId("event-row")).toHaveCount(0);
  } finally {
    withDb((d) => d.prepare("delete from incident where id=?").run(id));
  }
});

test("edge: device without os metadata (incident 9) still renders", async ({ page }) => {
  const res = await page.goto("/incidents/9");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("device-ip")).toHaveText(/\d+\.\d+\.\d+\.\d+/);
});

test.describe("edge: UTC display regardless of viewer timezone", () => {
  test.use({ timezoneId: "Pacific/Auckland" });
  test("23:59 UTC stays on Oct 09 in feed and detail", async ({ page }) => {
    const ts = Date.UTC(2026, 9, 9, 23, 59);
    const id = withDb((d) => cloneIncident(d, { title: "QA midnight incident", detected_at: ts, updated_at: ts }));
    try {
      await page.goto("/");
      const row = page.getByTestId("incident-row").filter({ hasText: "QA midnight incident" });
      await expect(row).toContainText("Oct 09, 2026, 23:59 UTC");
      await page.goto(`/incidents/${id}`);
      await expect(page.getByText("Oct 09, 2026, 23:59 UTC").first()).toBeVisible();
    } finally {
      withDb((d) => d.prepare("delete from incident where id=?").run(id));
    }
  });
});

test("edge: markup in stored text is shown as text, not executed", async ({ page }) => {
  const title = "<img src=x onerror=\"window.__pwned=1\"><script>window.__pwned=1</script>";
  const id = withDb((d) => cloneIncident(d, { title }));
  try {
    await page.goto("/");
    await expect(page.getByTestId("incident-row").filter({ hasText: title })).toHaveCount(1);
    await page.goto(`/incidents/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
  } finally {
    withDb((d) => d.prepare("delete from incident where id=?").run(id));
  }
});

test("edge: very long device-like title does not overflow the viewport", async ({ page }) => {
  const id = withDb((d) => cloneIncident(d, { title: "QA " + "longwordwithoutspaces".repeat(12) }));
  try {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const url of ["/", `/incidents/${id}`]) {
      await page.goto(url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, url).toBeLessThanOrEqual(0);
    }
  } finally {
    withDb((d) => d.prepare("delete from incident where id=?").run(id));
  }
});

