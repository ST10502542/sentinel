import path from "node:path";
import Database from "better-sqlite3";
import { expect, test, type Page } from "@playwright/test";

// SLICE-3 acceptance: resolution workflow (S4, AC-S4-1..11). Driven through the UI; the server action is
// replayed over HTTP (same Next-Action id the browser sent) for invalid / no-op / not-found input.
// Every test restores the incident states it touches.
const dbFile = path.resolve(process.cwd(), "data/e2e.db");
function row(id: number) {
  const d = new Database(dbFile, { readonly: true });
  d.pragma("busy_timeout = 5000");
  try {
    return d.prepare("select state, updated_at as u from incident where id=?").get(id) as { state: string; u: number } | undefined;
  } finally {
    d.close();
  }
}
function counts() {
  const d = new Database(dbFile, { readonly: true });
  try {
    return {
      events: (d.prepare("select count(*) c from event").get() as { c: number }).c,
      devices: (d.prepare("select count(*) c from device").get() as { c: number }).c,
      incidents: (d.prepare("select count(*) c from incident").get() as { c: number }).c,
    };
  } finally {
    d.close();
  }
}

type Kpi = { score: string; critical: string; warnings: string; devices: string; events: string };
const SEED: Kpi = { score: "87/100", critical: "2", warnings: "7", devices: "143", events: "12,482" };

async function expectHome(page: Page, over: Partial<Kpi>) {
  const want = { ...SEED, ...over };
  await page.goto("/");
  await expect(page.getByTestId("kpi-score")).toHaveText(want.score);
  await expect(page.getByTestId("kpi-critical")).toHaveText(want.critical);
  await expect(page.getByTestId("kpi-warnings")).toHaveText(want.warnings);
  await expect(page.getByTestId("kpi-devices")).toHaveText(want.devices);
  await expect(page.getByTestId("kpi-events")).toHaveText(want.events);
}

async function setState(page: Page, id: number, label: "Open" | "Investigating" | "Resolved") {
  await page.goto(`/incidents/${id}`);
  await page.getByRole("group", { name: "Resolution state" }).getByRole("button", { name: label, exact: true }).click();
  await expect(page.getByText(`Incident marked ${label}`)).toBeVisible();
  await expect(page.getByTestId("incident-state")).toHaveText(label);
}

// Capture the Next-Action id by performing one real change, then return a replay helper.
async function captureAction(page: Page, id: number, label: "Open" | "Investigating" | "Resolved") {
  let actionId = "";
  page.on("request", (r) => {
    if (r.method() === "POST" && r.headers()["next-action"]) actionId = r.headers()["next-action"];
  });
  await setState(page, id, label);
  expect(actionId).not.toBe("");
  return async (payload: unknown) => {
    const res = await page.request.post(`/incidents/${id}`, {
      headers: { "next-action": actionId, "content-type": "text/plain;charset=UTF-8", accept: "text/x-component" },
      data: JSON.stringify([payload]),
    });
    return { status: res.status(), body: await res.text() };
  };
}

test.describe.configure({ mode: "serial" });

test("AC-S4-1: all three states are offered; current one is pressed", async ({ page }) => {
  await page.goto("/incidents/3");
  const g = page.getByRole("group", { name: "Resolution state" });
  for (const l of ["Open", "Investigating", "Resolved"]) await expect(g.getByRole("button", { name: l, exact: true })).toBeVisible();
  await expect(g.getByRole("button", { name: "Open", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(g.getByRole("button", { name: "Investigating", exact: true })).toHaveAttribute("aria-pressed", "false");
});

test("AC-S4-2/3: resolving a Critical incident persists and moves KPIs to 90 / 1; warnings, devices, events unchanged", async ({ page }) => {
  const before = counts();
  try {
    await setState(page, 1, "Resolved");
    expect(row(1)?.state).toBe("resolved");
    await page.reload();
    await expect(page.getByTestId("incident-state")).toHaveText("Resolved");
    await expectHome(page, { score: "90/100", critical: "1" });
    // feed shows the new state, and the resolved row sorts after the unresolved ones
    const r = page.getByTestId("incident-row").filter({ hasText: "Multiple failed administrator logins" });
    await expect(r.getByTestId("state-badge")).toHaveText("Resolved");
    const states = await page.getByTestId("incident-row").getByTestId("state-badge").allTextContents();
    expect(states.indexOf("Resolved")).toBeGreaterThanOrEqual(states.length - 4);
    expect(counts()).toEqual(before);
  } finally {
    await setState(page, 1, "Open");
  }
  await expectHome(page, {});
});

test("AC-S4-4: resolving High (id 3) -> warnings 6, score 88; Medium (id 7) -> warnings 6, score 88", async ({ page }) => {
  for (const id of [3, 7]) {
    try {
      await setState(page, id, "Resolved");
      await expectHome(page, { score: "88/100", warnings: "6" });
    } finally {
      await setState(page, id, "Open");
    }
    await expectHome(page, {});
  }
});

test("AC-S4-5: Open -> Investigating changes no KPI (and Investigating -> Open neither)", async ({ page }) => {
  try {
    await setState(page, 1, "Investigating");
    expect(row(1)?.state).toBe("investigating");
    await expectHome(page, {});
    await expect(page.getByTestId("incident-row").filter({ hasText: "Multiple failed administrator logins" }).getByTestId("state-badge")).toHaveText("Investigating");
  } finally {
    await setState(page, 1, "Open");
  }
  await expectHome(page, {});
});

test("AC-S4-6: reopening a Resolved incident (to Open and to Investigating) restores counters and penalty", async ({ page }) => {
  try {
    await setState(page, 1, "Resolved");
    await expectHome(page, { score: "90/100", critical: "1" });
    await setState(page, 1, "Open");
    await expectHome(page, {});
    await setState(page, 1, "Resolved");
    await expectHome(page, { score: "90/100", critical: "1" });
    await setState(page, 1, "Investigating");
    await expectHome(page, {});
    // an already-seeded Resolved incident (id 10, critical) reopened adds a critical + 3 penalty
    await setState(page, 10, "Open");
    await expectHome(page, { score: "84/100", critical: "3" });
  } finally {
    await setState(page, 10, "Resolved");
    await setState(page, 1, "Open");
  }
  await expectHome(page, {});
});

test("resolving all unresolved incidents gives 100/100, 0, 0; reopening restores the seed", async ({ page }) => {
  const original: Record<number, string> = {};
  const L = { open: "Open", investigating: "Investigating", resolved: "Resolved" } as const;
  for (let id = 1; id <= 9; id++) original[id] = row(id)!.state;
  try {
    for (let id = 1; id <= 9; id++) await setState(page, id, "Resolved");
    await expectHome(page, { score: "100/100", critical: "0", warnings: "0" });
  } finally {
    for (let id = 1; id <= 9; id++) {
      await page.goto(`/incidents/${id}`);
      const want = L[original[id] as keyof typeof L];
      const btn = page.getByRole("group", { name: "Resolution state" }).getByRole("button", { name: want, exact: true });
      if ((await btn.getAttribute("aria-pressed")) !== "true") {
        await btn.click();
        await expect(page.getByTestId("incident-state")).toHaveText(want);
      }
    }
  }
  await expectHome(page, {});
});

test("AC-S4-10: failed request shows an error and the displayed state stays; no success toast", async ({ page }) => {
  await page.goto("/incidents/1");
  await page.route("**/incidents/1", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
  await page.getByRole("group", { name: "Resolution state" }).getByRole("button", { name: "Resolved", exact: true }).click();
  await expect(page.getByText("Could not reach the server. Please try again.")).toBeVisible();
  await expect(page.getByText("Incident marked Resolved")).toHaveCount(0);
  await expect(page.getByTestId("incident-state")).toHaveText("Open");
  await page.unroute("**/incidents/1");
  expect(row(1)?.state).toBe("open");
  await expectHome(page, {});
});

test("AC-S4-7/11: same-state is a successful no-op; updated_at changes only on a real change", async ({ page }) => {
  const seedUpdated = row(7)!.u;
  const replay = await captureAction(page, 7, "Investigating");
  try {
    const afterChange = row(7)!;
    expect(afterChange.state).toBe("investigating");
    expect(afterChange.u).toBeGreaterThan(seedUpdated); // AC-S4-11 changed
    await page.reload();
    await expect(page.getByTestId("incident-updated")).not.toBeEmpty();

    const same = await replay({ id: 7, state: "investigating" });
    expect(same.status).toBeLessThan(500);
    expect(same.body).toContain('"ok":true');
    expect(same.body).toContain('"changed":false');
    expect(row(7)).toEqual(afterChange); // unchanged state and updated_at

    const real = await replay({ id: 7, state: "open" });
    expect(real.body).toContain('"changed":true');
    expect(row(7)!.state).toBe("open");
    expect(row(7)!.u).toBeGreaterThanOrEqual(afterChange.u);
  } finally {
    await replay({ id: 7, state: "open" });
  }
  await expectHome(page, {});
});

test("AC-S4-8: invalid state / id is rejected with a validation error and nothing changes", async ({ page }) => {
  const replay = await captureAction(page, 7, "Investigating");
  try {
    const before = row(7)!;
    const before1 = row(1)!;
    for (const bad of [
      { id: 7, state: "closed" },
      { id: 7, state: "RESOLVED" },
      { id: 7, state: "" },
      { id: 7, state: null },
      { id: 7 },
      { id: 7, state: 1 },
      { id: -1, state: "open" },
      { id: 0, state: "open" },
      { id: 1.5, state: "open" },
      { id: "abc", state: "open" },
      {},
    ]) {
      const r = await replay(bad);
      expect(r.body, JSON.stringify(bad)).toContain('"ok":false');
      expect(r.body, JSON.stringify(bad)).toContain("VALIDATION");
      expect(r.body).not.toMatch(/\bat .*\.(ts|js):\d+/); // no stack trace
    }
    expect(row(7)).toEqual(before);
    expect(row(1)).toEqual(before1);
    await page.goto("/incidents/7");
    await expect(page.getByTestId("incident-state")).toHaveText("Investigating");
  } finally {
    await replay({ id: 7, state: "open" });
  }
  await expectHome(page, {});
});

test("AC-S4-9: changing a non-existent incident returns NOT_FOUND and changes nothing", async ({ page }) => {
  const replay = await captureAction(page, 7, "Investigating");
  try {
    const before = counts();
    const r = await replay({ id: 9999, state: "resolved" });
    expect(r.body).toContain('"ok":false');
    expect(r.body).toContain("NOT_FOUND");
    expect(row(9999)).toBeUndefined();
    expect(counts()).toEqual(before);
    await expectHome(page, {});
    await setState(page, 7, "Open").catch(() => {});
  } finally {
    await replay({ id: 7, state: "open" });
  }
});

test("rapid repeated changes: final persisted state equals the last request and KPIs match", async ({ page }) => {
  const replay = await captureAction(page, 1, "Investigating");
  try {
    for (const s of ["open", "resolved", "investigating", "resolved", "open", "resolved"]) {
      await replay({ id: 1, state: s });
    }
    expect(row(1)?.state).toBe("resolved");
    await expectHome(page, { score: "90/100", critical: "1" });
    await page.goto("/incidents/1");
    await expect(page.getByTestId("incident-state")).toHaveText("Resolved");
  } finally {
    await replay({ id: 1, state: "open" });
  }
  await expectHome(page, {});
});

test("two tabs: a change in one tab shows after reload in the other", async ({ browser }) => {
  const ctx = await browser.newContext();
  const a = await ctx.newPage();
  const b = await ctx.newPage();
  try {
    await b.goto("/incidents/3");
    await expect(b.getByTestId("incident-state")).toHaveText("Open");
    await setState(a, 3, "Resolved");
    await b.reload();
    await expect(b.getByTestId("incident-state")).toHaveText("Resolved");
  } finally {
    await setState(a, 3, "Open");
    await ctx.close();
  }
});
