import { test, expect } from "@playwright/test";
import fs from "fs";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.removeItem("byok"));
});

test("AC1: summary cards match the units table when counting rows by status (FR1, FR2)", async ({ page }) => {
  await page.goto("/");
  const table = page.getByTestId("units-table");

  await expect(table.locator('[data-testid^="unit-row-"]')).toHaveCount(12);
  await expect(table.locator('[data-status="occupied"]')).toHaveCount(9);
  await expect(table.locator('[data-status="vacant"]')).toHaveCount(2);
  await expect(table.locator('[data-status="notice"]')).toHaveCount(1);

  await expect(page.getByTestId("summary-total-units")).toContainText("12");
  await expect(page.getByTestId("summary-occupied-units")).toContainText("9");
  await expect(page.getByTestId("summary-occupancy-rate")).toContainText("75%");
  await expect(page.getByTestId("summary-rent-collected")).toContainText("7,075");
  await expect(page.getByTestId("summary-overdue-balance")).toContainText("4,700");
});

test("AC2: searching a tenant surname and filtering by status narrows the table instantly, clearing restores all rows (FR3)", async ({
  page,
}) => {
  await page.goto("/");
  const table = page.getByTestId("units-table");
  const rows = table.locator('[data-testid^="unit-row-"]');

  await page.getByTestId("search-input").fill("Rivera");
  await expect(rows).toHaveCount(2);

  await page.getByTestId("status-filter").selectOption("paid");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("Ana Rivera");

  await page.getByTestId("search-input").fill("");
  await page.getByTestId("status-filter").selectOption("all");
  await expect(rows).toHaveCount(12);
});

test("AC3: switching to Tenant role hides Export CSV and narrows to one unit; switching back to Admin restores both (FR5, FR6)", async ({
  page,
}) => {
  await page.goto("/");
  const rows = page.getByTestId("units-table").locator('[data-testid^="unit-row-"]');

  await expect(page.getByTestId("export-csv-button")).toBeVisible();
  await expect(rows).toHaveCount(12);

  await page.getByTestId("role-switcher").selectOption("tenant");
  await expect(page.getByTestId("export-csv-button")).toHaveCount(0);
  await expect(rows).toHaveCount(1);

  await page.getByTestId("role-switcher").selectOption("admin");
  await expect(page.getByTestId("export-csv-button")).toBeVisible();
  await expect(rows).toHaveCount(12);
});

test("Property Manager role scopes the table to their assigned property, without export (FR5)", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("role-switcher").selectOption("manager");
  await expect(page.getByTestId("export-csv-button")).toHaveCount(0);
  const rows = page.getByTestId("units-table").locator('[data-testid^="unit-row-"]');
  await expect(rows).toHaveCount(4);
  await expect(page.getByTestId("units-table")).toContainText("Maple Court Apartments");
});

test("AC5: exporting CSV downloads a file whose row count equals the currently filtered table row count (FR6)", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("search-input").fill("Rivera");
  await page.getByTestId("status-filter").selectOption("paid");

  const rowCount = await page.getByTestId("units-table").locator('[data-testid^="unit-row-"]').count();
  expect(rowCount).toBe(1);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("export-csv-button").click(),
  ]);

  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const content = fs.readFileSync(filePath as string, "utf-8");
  const dataLines = content.trim().split("\n").slice(1);
  expect(dataLines).toHaveLength(rowCount);
  expect(content).toContain("Ana Rivera");
});
