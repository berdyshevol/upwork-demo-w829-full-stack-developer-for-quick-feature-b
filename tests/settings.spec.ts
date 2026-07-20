import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.removeItem("byok"));
});

test("Settings: BYOK dialog defaults to Anthropic, switching provider updates the key label and model options", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("settings-button").click();

  const dialog = page.getByTestId("settings-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId("byok-key-label")).toContainText("Anthropic");

  await dialog.getByTestId("byok-provider-trigger").click();
  await page.getByRole("option", { name: "OpenAI" }).click();

  await expect(dialog.getByTestId("byok-key-label")).toContainText("OpenAI");

  await dialog.getByTestId("byok-model-trigger").click();
  await expect(page.getByRole("option", { name: "gpt-4o-mini" })).toBeVisible();
  await page.keyboard.press("Escape");
});

test("Settings: saving a key persists to localStorage, Clear wipes it", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("settings-button").click();
  const dialog = page.getByTestId("settings-dialog");

  await dialog.getByTestId("byok-api-key-input").fill("test-key-123");
  await dialog.getByTestId("byok-save-button").click();

  const saved = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(saved).toContain("test-key-123");

  await page.getByTestId("settings-button").click();
  await dialog.getByTestId("byok-clear-button").click();
  const cleared = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(cleared).toBeNull();
});
