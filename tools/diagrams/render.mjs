// Builds docs/diagrams/ from investigation-agent.src.html:
//   investigation-agent.html            one self-contained file, fonts embedded
//   investigation-agent.pdf             both pages, vector
//   investigation-agent-overview.png    page 1, for slides
//   investigation-agent-technical.png   page 2, for slides
// Run: node tools/diagrams/render.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const out = resolve(root, "docs/diagrams");

const font = (family, file) => {
  const data = readFileSync(resolve(root, "node_modules/@fontsource-variable", file)).toString("base64");
  return `@font-face{font-family:"${family}";font-weight:200 900;font-style:normal;src:url(data:font/woff2;base64,${data}) format("woff2");}`;
};
const fonts =
  font("Hanken Grotesk Variable", "hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2") +
  font("Bricolage Grotesque Variable", "bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2");

const html = readFileSync(resolve(here, "investigation-agent.src.html"), "utf8").replace("/*FONTS*/", fonts);
const page = resolve(out, "investigation-agent.html");
writeFileSync(page, html);

// Same rule as playwright.config.ts: a system or pre-installed Chromium when one exists.
const executablePath = [process.env.PW_CHROMIUM, "/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(
  (path) => path && existsSync(path),
);
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const tab = await browser.newPage({ viewport: { width: 1600, height: 1131 }, deviceScaleFactor: 2 });
await tab.goto(pathToFileURL(page).href);
await tab.evaluate(() => document.fonts.ready);

// A box whose text does not fit is a broken diagram: the files are still written so the
// spill can be seen, and the build exits non-zero.
const spills = await tab.evaluate(() =>
  [...document.querySelectorAll(".page [data-fit]")]
    .filter((box) => box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1)
    .map((box) => box.textContent.trim().slice(0, 60)),
);
await tab.locator("#overview").screenshot({ path: resolve(out, "investigation-agent-overview.png") });
await tab.locator("#technical").screenshot({ path: resolve(out, "investigation-agent-technical.png") });
await tab.pdf({ path: resolve(out, "investigation-agent.pdf"), width: "1600px", height: "1131px", printBackground: true });
await browser.close();
console.log("written to", out);
if (spills.length) {
  console.error("Text does not fit in:\n  " + spills.join("\n  "));
  process.exit(1);
}
