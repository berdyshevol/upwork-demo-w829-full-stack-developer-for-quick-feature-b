import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.removeItem("byok"));
});

test("FR4: clicking a unit opens the tenant detail panel with lease terms and payment history", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("unit-row-2A").click();

  const panel = page.getByTestId("tenant-detail-panel");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("Jordan Alvarez");
  await expect(panel).toContainText("Lease");
  await expect(panel).toContainText("Deposit");

  const historyRows = panel.getByTestId("payment-history").locator('[data-testid^="payment-row-"]');
  await expect(historyRows).toHaveCount(4);
});

test("BYOK gate: without a configured key, the AI drafting hint is visible and the reminder falls back to a sample draft", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("status-filter").selectOption("overdue");
  await page.getByTestId("unit-row-2A").click();

  await expect(page.getByTestId("ai-hint")).toBeVisible();

  await page.getByTestId("draft-reminder-button").click();
  await expect(page.getByTestId("reminder-modal")).toBeVisible();
  await expect(page.getByTestId("reminder-sample-notice")).toBeVisible();
});

test("AC4: drafting a reminder for an overdue unit returns a draft quickly, with no API key sent or present in page source (FR7, FR8)", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("status-filter").selectOption("overdue");
  await page.getByTestId("unit-row-2A").click();

  let sentBody: Record<string, unknown> | null = null;
  page.on("request", (req) => {
    if (req.url().includes("/api/reminder") && req.method() === "POST") {
      sentBody = req.postDataJSON();
    }
  });

  await page.getByTestId("draft-reminder-button").click();
  await expect(page.getByTestId("reminder-modal")).toBeVisible({ timeout: 5000 });
  await expect(page.getByTestId("reminder-subject")).not.toBeEmpty();
  await expect(page.getByTestId("reminder-body")).not.toBeEmpty();

  expect(sentBody).not.toBeNull();
  expect((sentBody as Record<string, unknown>).apiKey ?? "").toBe("");

  const html = await page.content();
  expect(html).not.toContain("sk-ant-");
  expect(html).not.toContain("sk-proj-");
});

test("FR9: confirming a drafted reminder marks the unit with a reminder-sent badge", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("status-filter").selectOption("overdue");
  await page.getByTestId("unit-row-2A").click();
  await page.getByTestId("draft-reminder-button").click();

  await expect(page.getByTestId("reminder-modal")).toBeVisible();
  await page.getByTestId("reminder-confirm-button").click();
  await expect(page.getByTestId("reminder-modal")).toBeHidden();

  await expect(page.getByTestId("reminder-sent-badge-2A")).toBeVisible();
});

test("BYOK happy path: a configured provider key drafts live-style AI content without the sample notice", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("byok", JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" }));
  });
  await page.goto("/");
  await page.getByTestId("status-filter").selectOption("overdue");
  await page.getByTestId("unit-row-2A").click();

  await expect(page.getByTestId("ai-hint")).toBeHidden();

  await page.getByTestId("draft-reminder-button").click();
  await expect(page.getByTestId("reminder-modal")).toBeVisible();
  await expect(page.getByTestId("reminder-sample-notice")).toBeHidden();
  await expect(page.getByTestId("reminder-subject")).toContainText("overdue");
});
