import { expect, test, type Page } from "@playwright/test";

const feed = (page: Page) => page.locator(".feed--main");
const activeVideo = (page: Page) => page.locator(".feed__video[data-active='true']");

/** Where the recording on the incident camera is, once it has finished seeking. */
async function clipTime(page: Page) {
  const video = activeVideo(page);
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState >= 2 && !element.seeking)).toBe(true);
  return video.evaluate((element: HTMLVideoElement) => element.currentTime);
}

/**
 * Mean difference per colour channel (0 to 255) between the frame the
 * recording is showing and evidence image number `index` on the agent's table.
 */
async function differenceFromEvidence(page: Page, index: number) {
  await clipTime(page);
  return page.evaluate(async (frameIndex) => {
    const video = document.querySelector<HTMLVideoElement>(".feed__video[data-active='true']")!;
    const image = document.querySelectorAll<HTMLImageElement>(".frame .still__frame")[frameIndex]!;
    await image.decode();
    const draw = (source: CanvasImageSource) => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d")!;
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const a = draw(video);
    const b = draw(image);
    let total = 0;
    for (let i = 0; i < a.length; i += 4) total += Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!);
    return total / ((a.length / 4) * 3);
  }, index);
}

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
  await expect(inbox.getByRole("heading", { name: "Possible weapon" })).toBeVisible();
  await expect(inbox.getByText("Emergency response started")).toBeVisible();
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

test("every camera shows recorded footage, and nothing on screen is drawn", async ({ page }) => {
  for (const [story, clip] of [[1, "freezer"], [2, "toiletries"], [3, "counter-day"], [4, "sweets"], [5, "counter-night"]] as const) {
    await page.goto(`/?story=${story}&beat=2`);
    await expect(feed(page)).toHaveAttribute("data-clip", clip);
    await expect(feed(page).getByText("Recorded CCTV")).toBeVisible();
    await expect(activeVideo(page)).toHaveCount(1);
    // The other cameras are stills from the other recordings, and say so.
    await expect(page.locator(".side-caption")).toContainText("Recorded stills");
    const stills = page.locator(".feed--side img");
    await expect(stills).toHaveCount(3);
    const sources = await stills.evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src));
    for (const source of sources) {
      expect(source).toMatch(/\/footage\/[a-z-]+-poster\.jpg$/);
      expect(source).not.toContain(`/${clip}-poster`);
    }
    // No drawn scene, figure or detection box anywhere on the stage.
    await expect(page.locator(".stage svg.scene, .stage .figure, .stage .detection-box")).toHaveCount(0);
  }
  await expect(page.getByText("Recorded clips, faces hidden. Agent findings scripted.")).toBeVisible();
});

test("detector output is shown as recorded, and a missing one is never drawn in", async ({ page }) => {
  // Real detector output: read from the clip, and nothing drawn over the footage.
  await page.goto("/?story=1&beat=3");
  const shoplifting = page.locator(".model[data-product='shoplifting']");
  await expect(shoplifting).toContainText("SHOPLIFTING 87%");
  await expect(shoplifting).toContainText("as recorded");
  await expect(feed(page).locator(".detection-box")).toHaveCount(0);

  // No detector output in the clip: the alarm is labelled as simulated, and still no box is drawn.
  await page.goto("/?story=3&beat=2");
  const armed = page.locator(".model[data-product='armed-robbery']");
  await expect(armed).toContainText("simulated for this clip");
  await expect(feed(page).getByText("Simulated alarm")).toBeVisible();
  await expect(feed(page).locator(".detection-box")).toHaveCount(0);

  // The same holds for the false alarm: its clip has no detector output either.
  await page.goto("/?story=2&beat=2");
  await expect(shoplifting).toContainText("Shoplifting alert");
  await expect(shoplifting).toContainText("simulated for this clip");
  await expect(feed(page).getByText("Simulated alarm")).toBeVisible();
});

test("the recording follows the story: it waits when paused and plays to the beat's end", async ({ page }) => {
  await page.goto("/?story=1&beat=3");
  // Paused on the detection beat: the clip rests on the frame where the recorded label turns red.
  expect(await clipTime(page)).toBeCloseTo(2.683, 1);
  await page.waitForTimeout(600);
  expect(await clipTime(page)).toBeCloseTo(2.683, 1);

  await page.getByRole("button", { name: "Resume" }).click();
  await expect.poll(() => activeVideo(page).evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(3);
  await page.getByRole("button", { name: "Pause" }).click();
  const held = await clipTime(page);
  await page.waitForTimeout(600);
  expect(await clipTime(page)).toBeCloseTo(held, 2);
  // It never runs past the stretch this beat and the next one cover.
  expect(held).toBeLessThanOrEqual(6.25);
});

test("the alert reaches the inbox while the recording is still playing", async ({ page }) => {
  await page.goto("/?story=1&beat=4&play=1");
  const inbox = page.getByRole("region", { name: "Neuvi inbox" });
  await expect(inbox.getByRole("heading", { name: "Possible shoplifting" })).toBeVisible();
  const during = await activeVideo(page).evaluate((element: HTMLVideoElement) => ({ time: element.currentTime, paused: element.paused }));
  expect(during.time).toBeGreaterThan(3.7);
  expect(during.time).toBeLessThan(6.2);
  expect(during.paused).toBe(false);
  await expect(page.getByRole("region", { name: "Investigation Agent" }).getByText("Standing by")).toBeVisible();
});

test("evidence frames are the frames the recording shows", async ({ page }) => {
  // Story 1, reading the second frame: the recording rests on that same moment.
  await page.goto("/?story=1&beat=8");
  expect(await clipTime(page)).toBeCloseTo(2.95, 2);
  expect(await differenceFromEvidence(page, 1)).toBeLessThan(4);
  // A different frame of the same clip is clearly not the same picture.
  expect(await differenceFromEvidence(page, 0)).toBeGreaterThan(8);

  // Story 4, the frame the agent asked for.
  await page.goto("/?story=4&beat=8");
  expect(await clipTime(page)).toBeCloseTo(11.517, 2);
  expect(await differenceFromEvidence(page, 3)).toBeLessThan(4);

  // Story 2, the frame the agent asked for: a bottle held in plain view.
  await page.goto("/?story=2&beat=10");
  expect(await clipTime(page)).toBeCloseTo(9.933, 2);
  expect(await differenceFromEvidence(page, 2)).toBeLessThan(4);
  expect(await differenceFromEvidence(page, 1)).toBeGreaterThan(4);

  // Story 3, armed robbery.
  await page.goto("/?story=3&beat=6");
  expect(await clipTime(page)).toBeCloseTo(3.021, 2);
  expect(await differenceFromEvidence(page, 1)).toBeLessThan(4);
});

test("an open question is what makes the agent ask for more", async ({ page }) => {
  await page.goto("/?story=4&beat=6");
  const agent = page.getByRole("region", { name: "Investigation Agent" });
  await expect(agent.locator(".ledger li[data-status='open']")).toHaveCount(2);
  await expect(agent.getByText("Not yet")).toBeVisible();

  await page.goto("/?story=4&beat=7");
  await expect(agent.getByText("Asking for more")).toBeVisible();
  await expect(agent.getByText("The shopper walking out, five seconds later")).toBeVisible();

  await page.goto("/?story=4&beat=9");
  await expect(agent.locator(".frame[data-arrived='true']")).toHaveCount(4);
  await expect(agent.locator(".ledger li[data-status='answered']")).toHaveCount(2);
  await expect(agent.locator(".ledger li[data-status='open']")).toHaveCount(1);
  await expect(agent.getByText("Still no")).toBeVisible();
});

test("plays all five situations and starts over, with no errors and nothing fetched from outside", async ({ page }) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  const outside: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(String(error)));
  page.on("requestfailed", (request) => {
    // A clip request cut short by a seek is not a failure.
    if (!request.url().endsWith(".mp4")) problems.push(`failed: ${request.url()}`);
  });
  page.on("request", (request) => {
    const { hostname, protocol } = new URL(request.url());
    if (protocol !== "data:" && protocol !== "blob:" && hostname !== "127.0.0.1") outside.push(request.url());
  });

  await page.goto("/?speed=30");
  await page.getByRole("button", { name: "Start the simulation" }).click();
  for (const situation of [1, 2, 3, 4, 5]) {
    await expect(page.getByText(`Situation ${situation} of 5`)).toBeVisible({ timeout: 30_000 });
    await expect(feed(page)).toHaveAttribute("data-source", "recorded");
  }
  // No manual switching: it comes back round to the first situation on its own.
  await expect(page.getByText("Situation 1 of 5")).toBeVisible({ timeout: 30_000 });
  expect(problems).toEqual([]);
  expect(outside).toEqual([]);
});

test("F switches full screen on and off, and the stage keeps playing", async ({ page }) => {
  await page.goto("/?story=1&beat=2&play=1");
  await page.locator("body").click({ position: { x: 800, y: 500 } });
  await page.keyboard.press("f");
  await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true);
  const before = await activeVideo(page).evaluate((element: HTMLVideoElement) => element.currentTime);
  await expect.poll(() => activeVideo(page).evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(before);
  await expect(page.locator(".stage")).toBeVisible();
  await page.keyboard.press("f");
  await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(false);
});
