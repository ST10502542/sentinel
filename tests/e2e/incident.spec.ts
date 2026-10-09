import { expect, test } from "@playwright/test";

test("incident 1 detail shows facts and event history", async ({ page }) => {
  await page.goto("/incidents/1");
  await expect(page.getByRole("heading", { level: 1, name: "Multiple failed administrator logins" })).toBeVisible();
  await expect(page.getByText("CRITICAL").first()).toBeVisible();
  await expect(page.getByText("nw-dc-01").first()).toBeVisible();
  await expect(page.getByTestId("device-ip")).toHaveText("10.10.0.10");
  await expect(page.getByTestId("incident-ip")).toHaveText("203.0.113.45");
  await expect(page.getByText("UTC").first()).toBeVisible();
  expect(await page.getByTestId("event-row").count()).toBeGreaterThanOrEqual(24);
});

for (const bad of ["abc", "9999"]) {
  test(`/incidents/${bad} shows not found`, async ({ page }) => {
    await page.goto(`/incidents/${bad}`);
    await expect(page.getByRole("heading", { name: "Incident not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to dashboard" })).toBeVisible();
  });
}

test("unknown route shows generic Page not found", async ({ page }) => {
  await page.goto("/foo");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
