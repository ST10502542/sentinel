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
