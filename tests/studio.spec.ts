import { expect, test } from "@playwright/test";

test.describe("Neuvi Investigation Studio SPA", () => {
  test("renders animated architecture canvas, zero external calls, and steps through S1", async ({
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

    await expect(page.getByRole("heading", { name: "Neuvi Investigation Studio" })).toBeVisible();
    await expect(page.getByText("SYNTHETIC SIMULATION · DETERMINISTIC FIXTURES")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "1. Fast Ingest & Immediate Case Delivery" }),
    ).toBeVisible();

    // Verify zero horizontal overflow at 1440x900
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    // Step forward through park -> evidence ready -> semantic reasoning
    await page.getByRole("button", { name: "Next step" }).click();
    await expect(
      page.getByRole("heading", { name: "2. Async Discovery & Bounded 1x Job-Lease Park" }),
    ).toBeVisible();
    await expect(page.getByText("waiting_for_evidence", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Next step" }).click();
    await expect(
      page.getByRole("heading", { name: "3. Evidence Ready → 3-Frame SHA-256 & EXIF Strip" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Next step" }).click();
    await expect(
      page.getByRole("heading", {
        name: "4. Fenced reserve_call() & $0 OpenRouter Semantic Reasoning",
      }),
    ).toBeVisible();

    // Click a canvas node to inspect its architecture reference
    await page.getByRole("button", { name: /Investigation Worker/ }).click();
    await expect(page.getByText("investigation/worker.py:InvestigationWorker")).toBeVisible();
    await page.getByRole("button", { name: "Close node detail" }).click();

    expect(consoleErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test("switches scenarios, variants (shadow/lab_filter/timeout), Proposed V2+, theme, and Presentation Mode", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/");

    // S2: False-Positive Filtering + interactive variants
    await page.getByRole("button", { name: /S2/ }).click();
    await page.getByRole("button", { name: /Shadow Decision Logged/i }).click();
    await expect(page.getByText("policy: would_suppress")).toBeVisible();

    await page.getByRole("button", { name: "Local Lab (lab_filter)" }).click();
    await expect(page.getByText("policy: lab_signal_suppressed")).toBeVisible();
    await expect(page.getByText("operational: deliver", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Lab 16s Timeout (Fail-Open)" }).click();
    await page.getByRole("button", { name: /16\.0s Browser Hold Expires/i }).click();
    await expect(page.getByText("policy: lab_16s_timeout_deliver")).toBeVisible();

    // S3: Armed Robbery Immediate Bypass
    await page.getByRole("button", { name: /S3/ }).click();
    await expect(page.getByText("ARMED ROBBERY", { exact: true })).toBeVisible();

    // S4: Provider Failures & 60s Circuit Breaker + Crash variant
    await page.getByRole("button", { name: /S4/ }).click();
    await expect(page.getByText("60s gap", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Worker Crash After reserve_call()" }).click();
    await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByText("reason: provider_outcome_unknown")).toBeVisible();

    // S6: Proposed V2+ auto-reveals Proposed nodes
    await page.getByRole("button", { name: /S6/ }).click();
    await expect(page.getByRole("button", { name: /Active NVR & POS Collector/ })).toBeVisible();

    // Toggle Light Theme
    await page.getByRole("button", { name: "Toggle dark or light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // Enter Presentation Mode, advance step, exit via Esc
    await page.getByRole("button", { name: "Present" }).click();
    await expect(page.getByRole("button", { name: /Exit Presentation/ })).toBeVisible();
    await page.getByRole("button", { name: "Next slide" }).click();
    await expect(
      page.getByRole("heading", {
        name: "2. Local VLM Self-Critique & Non-Biometric Behavioral Memory",
      }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Neuvi Investigation Studio" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});
