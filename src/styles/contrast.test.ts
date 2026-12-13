import { describe, expect, it } from "vitest";

function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("WCAG 2.2 AA design token contrast", () => {
  const darkBgs = ["#060b16", "#0c1426"];
  const lightBgs = ["#edf1f7", "#ffffff"];

  const tokens: Array<[string, string, string]> = [
    ["text-primary", "#edf2f9", "#0f172a"],
    ["text-secondary", "#a3b4cf", "#475569"],
    ["status-verified", "#34d399", "#047857"],
    ["status-info", "#38bdf8", "#0369a1"],
    ["status-warning", "#fbbf24", "#92400e"],
    ["status-critical", "#f87171", "#b91c1c"],
    ["status-neutral", "#94a3b8", "#475569"],
    ["lane-shoplifting", "#818cf8", "#4338ca"],
    ["lane-armed-robbery", "#fb7185", "#be123c"],
    ["maturity-proposed", "#c084fc", "#6d28d9"],
  ];

  it("meets >= 4.5:1 text contrast on all Obsidian Dark and Editorial Light surfaces", () => {
    for (const [name, darkFg, lightFg] of tokens) {
      for (const bg of darkBgs) {
        expect(contrastRatio(darkFg, bg), `${name} dark on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const bg of lightBgs) {
        expect(contrastRatio(lightFg, bg), `${name} light on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
