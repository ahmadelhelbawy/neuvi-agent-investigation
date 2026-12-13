import { expect, test } from "@playwright/test";

test("opens on the intro and names the product correctly", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Neuvi Investigation Agent");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The Investigation Agent finds out what.");
  await expect(page.getByText(/Investigation Studio/i)).toHaveCount(0);
});

test("one click starts a simulation that runs through situations by itself", async ({ page }) => {
  await page.goto("/?speed=40");
  await page.getByRole("button", { name: "Start the simulation" }).click();
  await expect(page.getByText("Situation 1 of 5")).toBeVisible();
  await expect(page.getByText("Situation 2 of 5")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Situation 3 of 5")).toBeVisible({ timeout: 15_000 });
});

test("pause holds the story and resume continues it", async ({ page }) => {
  await page.goto("/?speed=40");
  await page.getByRole("button", { name: "Start the simulation" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  const line = page.locator(".narration__line");
  const held = await line.textContent();
  await page.waitForTimeout(1200);
  await expect(line).toHaveText(held ?? "");
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(line).not.toHaveText(held ?? "", { timeout: 5000 });
});

test("the agent shows its workflow and delivers findings to the inbox", async ({ page }) => {
  await page.goto("/?story=1&beat=12");
  const agent = page.getByRole("region", { name: "Investigation Agent" });
  await expect(agent.getByText("Gather evidence")).toBeVisible();
  await expect(agent.getByRole("heading", { name: "The evidence supports this alert" })).toBeVisible();
  const inbox = page.getByRole("region", { name: "Neuvi inbox" });
  await expect(inbox.getByText("From the Investigation Agent")).toBeVisible();
});

test("the agent asks for more evidence when the first look is not enough", async ({ page }) => {
  await page.goto("/?story=2&beat=8");
  await expect(page.getByText("Asking for more")).toBeVisible();
  await expect(page.getByText("Agent asked for one more moment")).toBeVisible();
});

test("an armed robbery alarm is delivered while the agent is still standing by", async ({ page }) => {
  await page.goto("/?story=3&beat=4");
  const inbox = page.getByRole("region", { name: "Neuvi inbox" });
  await expect(inbox.getByRole("heading", { name: "Possible weapon" })).toBeVisible();
  await expect(inbox.getByText("Emergency response started")).toBeVisible();
  await expect(page.getByRole("region", { name: "Investigation Agent" }).getByText("Standing by")).toBeVisible();
});

test("the alert still arrives when the agent is unavailable", async ({ page }) => {
  await page.goto("/?story=5&beat=5");
  await expect(page.getByText("No findings this time")).toBeVisible();
  const inbox = page.getByRole("region", { name: "Neuvi inbox" });
  await expect(inbox.getByRole("heading", { name: "Suspicious behavior" })).toBeVisible();
  await expect(inbox.getByText("Investigation unavailable", { exact: true })).toBeVisible();
});

test("proposed capabilities are labelled as proposed", async ({ page }) => {
  await page.goto("/?story=2&beat=14");
  await expect(page.getByText("Proposed, not built yet")).toBeVisible();
  await page.getByRole("button", { name: /built and what.s next/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What is built, and what comes next");
  await expect(page.getByRole("heading", { name: "Armed Robbery is never blocked" })).toBeVisible();
  await page.getByRole("link", { name: "Back to the simulation" }).click();
  await expect(page.getByRole("region", { name: "Neuvi inbox" })).toBeVisible();
});
