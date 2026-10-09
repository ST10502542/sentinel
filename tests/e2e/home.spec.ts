import { expect, test } from "@playwright/test";

test("home shows the seeded KPIs and the simulated-data label", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Security overview" })).toBeVisible();
  await expect(page.getByTestId("kpi-score")).toHaveText("87/100");
  await expect(page.getByTestId("kpi-critical")).toHaveText("2");
  await expect(page.getByTestId("kpi-warnings")).toHaveText("7");
  await expect(page.getByTestId("kpi-devices")).toHaveText("143");
  await expect(page.getByTestId("kpi-events")).toHaveText("12,482");
  await expect(page.getByText("Simulated data").first()).toBeVisible();
});

test("page titles: home, incident detail, not-found", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Sentinel");
  await page.goto("/incidents/1");
  await expect(page).toHaveTitle("Multiple failed administrator logins · Sentinel");
  await page.goto("/incidents/99999");
  await expect(page).toHaveTitle("Incident not found · Sentinel");
  await page.goto("/nope-xyz");
  await expect(page).toHaveTitle("Page not found · Sentinel");
});

test("feed lists 12 incidents with severity words and opens detail by click and keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("incident-row")).toHaveCount(12);
  const rows = page.getByTestId("incident-row");
  await expect(rows.filter({ hasText: "Multiple failed administrator logins" }).first()).toContainText("CRITICAL");
  await expect(rows.filter({ hasText: "Suspicious IP connection detected" }).first()).toContainText("HIGH");
  await expect(rows.filter({ hasText: "Outdated software detected" }).first()).toContainText("MEDIUM");
  await rows.filter({ hasText: "Multiple failed administrator logins" }).first().getByRole("link").click();
  await expect(page).toHaveURL(/\/incidents\/1$/);

  await page.goto("/");
  const link = page.getByTestId("incident-row").first().getByRole("link");
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/incidents\/\d+$/);
});

test("theme toggle switches between dark and light", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Toggle light or dark theme" }).click();
  await expect(html).not.toHaveClass(/dark/);
});

test("keyboard focus shows a solid outline on the theme toggle", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle light or dark theme" });
  for (let i = 0; i < 30 && !(await toggle.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-style", "solid");
});
