import { expect, test } from "@playwright/test";

test.describe("AI Security Analyst", () => {
  test("engine badge stays on one line at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/incidents/1");
    const box = await page.getByTestId("analyst-engine").boundingBox();
    expect(box?.height).toBe(22);
  });

  test("incident 1: rule-based panel is specific to the incident", async ({ page }) => {
    await page.goto("/incidents/1");
    await expect(page.getByTestId("analyst-engine")).toHaveText("Rule-based");
    const panel = page.getByTestId("analyst-panel");
    await expect(panel).toContainText("nw-dc-01");
    await expect(panel).toContainText("203.0.113.45");
    await expect(panel).toContainText("24");
    await expect(panel.getByRole("heading", { name: "What happened" })).toBeVisible();
    await expect(panel.getByRole("heading", { name: "Why it matters" })).toBeVisible();
    await expect(panel.getByRole("heading", { name: "Recommended steps" })).toBeVisible();
  });

  test("recommended action equals the first analyst step", async ({ page }) => {
    await page.goto("/incidents/1");
    const first = await page.getByTestId("analyst-step").first().innerText();
    // The step text node sits after the aria-hidden number; compare by containment.
    const rec = (await page.getByTestId("recommended-action").innerText()).trim();
    expect(first).toContain(rec);
  });

  test("every seeded incident renders at least one step", async ({ page }) => {
    for (let id = 1; id <= 12; id++) {
      await page.goto(`/incidents/${id}`);
      await expect(page.getByTestId("analyst-step").first()).toBeVisible();
    }
  });

  test("resolving keeps the panel and adapts the text", async ({ page }) => {
    await page.goto("/incidents/1");
    await page.getByRole("button", { name: "Resolved" }).click();
    await expect(page.getByTestId("incident-state")).toHaveText(/Resolved/);
    await expect(page.getByTestId("analyst-panel")).toContainText("This incident has been resolved.");
    await page.getByRole("button", { name: "Open", exact: true }).click(); // restore seed for other specs
    await expect(page.getByTestId("incident-state")).toHaveText(/Open/);
  });
});
