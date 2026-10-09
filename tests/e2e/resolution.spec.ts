import { expect, test } from "@playwright/test";

// SLICE-3 acceptance: resolution workflow (AC-S4-1..3, -6, -10). Ends with incident 1 back to Open.
test("resolve then reopen updates incident and KPIs; failure keeps state", async ({ page }) => {
  await page.goto("/incidents/1");
  const state = page.getByTestId("incident-state");
  await expect(state).toHaveText("Open");

  const group = page.getByRole("group", { name: "Resolution state" });
  await expect(group.getByRole("button", { name: "Open" })).toHaveAttribute("aria-pressed", "true");
  await expect(group.getByRole("button", { name: "Open" })).toBeDisabled();

  await group.getByRole("button", { name: "Resolved" }).click();
  await expect(page.getByText("Incident marked Resolved")).toBeVisible();
  await expect(state).toHaveText("Resolved");
  await expect(group.getByRole("button", { name: "Resolved" })).toBeFocused();
  await page.reload();
  await expect(state).toHaveText("Resolved");

  await page.goto("/");
  await expect(page.getByTestId("kpi-score")).toContainText("90/100");
  await expect(page.getByTestId("kpi-critical")).toContainText("1");
  await expect(page.getByTestId("kpi-warnings")).toContainText("7");

  await page.goto("/incidents/1");
  await page.getByRole("group", { name: "Resolution state" }).getByRole("button", { name: "Open" }).click();
  await expect(page.getByText("Incident marked Open")).toBeVisible();
  await expect(state).toHaveText("Open");
  await page.goto("/");
  await expect(page.getByTestId("kpi-score")).toContainText("87/100");
  await expect(page.getByTestId("kpi-critical")).toContainText("2");

  await page.goto("/incidents/1");
  await page.route("**/incidents/1", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
  await page.getByRole("group", { name: "Resolution state" }).getByRole("button", { name: "Investigating" }).click();
  await expect(page.getByText("Could not reach the server. Please try again.")).toBeVisible();
  await expect(state).toHaveText("Open");
  await page.unroute("**/incidents/1");
});
