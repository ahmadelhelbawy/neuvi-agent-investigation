import { expect, test } from "@playwright/test";

test.describe("Neuvi Investigation Studio — Demo View (Default) & Technical View", () => {
  test("opens in calm, continuous Demo View with all 5 executive scenarios and zero external calls", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("request", (req) => {
      const url = req.url();
      if (
        !url.startsWith("http://127.0.0.1") &&
        !url.startsWith("data:") &&
        !url.startsWith("blob:")
      ) {
        externalRequests.push(url);
      }
    });

    await page.goto("/");

    // Defaults to Demo View (non-technical, living flow running)
    await expect(page.getByRole("heading", { name: "Neuvi Investigation Studio" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Demo View" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: /Living Flow · Pause/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /01 Camera Event/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /03 Investigation Agent/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Urgent Escalation/ })).toBeVisible();

    // Pause living flow for deterministic UI assertions
    await page.getByRole("button", { name: /Living Flow · Pause/ }).click();
    await expect(page.getByRole("button", { name: /Paused · Resume/ })).toBeVisible();

    // Verify zero horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    // Step through False Positive Filtered -> Unclear Evidence -> Serious Threat -> Agent Unavailable
    await page.getByRole("tab", { name: "False Positive Filtered" }).click();
    await page.getByRole("button", { name: /^False Alert Filtered/ }).click();
    await expect(
      page.getByRole("heading", {
        name: "Store team stays focused — false alert kept out of their way",
      }),
    ).toBeVisible();

    await page.getByRole("tab", { name: "Unclear Evidence" }).click();
    await page.getByRole("button", { name: /^Human Review/ }).click();
    await expect(
      page.getByRole("heading", {
        name: "Store operator reviews directly and records the final call",
      }),
    ).toBeVisible();

    await page.getByRole("tab", { name: "Serious Threat" }).click();
    await page.getByRole("button", { name: /^Urgent Escalation/ }).click();
    await expect(page.getByText("IMMEDIATE SAFETY BYPASS · ZERO AI WAIT")).toBeVisible();

    await page.getByRole("tab", { name: "Agent Unavailable" }).click();
    await page.getByRole("button", { name: /^Team Alert/ }).click();
    await expect(page.getByText("SAFE FAIL-OPEN PATH · ALERT STILL DELIVERED")).toBeVisible();

    // Toggle Roadmap V2+ preview and Fullscreen Presentation Mode
    await page.getByRole("button", { name: /Show Roadmap V2\+/ }).click();
    await expect(page.getByText("PROPOSED V2+")).toBeVisible();

    await page.getByRole("button", { name: "Present" }).click();
    await expect(page.getByRole("button", { name: /Exit Fullscreen/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Neuvi Investigation Studio" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test("switches cleanly to Technical View (engineers) with all technical scenarios & variants", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/");

    // Switch to Technical View
    await page.getByRole("button", { name: "Technical View" }).click();
    await expect(page.getByRole("button", { name: "Technical View" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      page.getByRole("heading", { name: "1. Fast Ingest & Immediate Case Delivery" }),
    ).toBeVisible();

    // Verify S2 interactive variants & S6 Proposed V2+
    await page.getByRole("button", { name: /S2/ }).click();
    await page.getByRole("button", { name: /Shadow Decision Logged/i }).click();
    await expect(page.getByText("policy: would_suppress")).toBeVisible();

    await page.getByRole("button", { name: "Lab 16s Timeout (Fail-Open)" }).click();
    await page.getByRole("button", { name: /16\.0s Browser Hold Expires/i }).click();
    await expect(page.getByText("policy: lab_16s_timeout_deliver")).toBeVisible();

    await page.getByRole("button", { name: /S6/ }).click();
    await expect(page.getByRole("button", { name: /Active NVR & POS Collector/ })).toBeVisible();

    // Toggle Light Theme
    await page.getByRole("button", { name: "Toggle dark or light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    expect(consoleErrors).toEqual([]);
  });
});
