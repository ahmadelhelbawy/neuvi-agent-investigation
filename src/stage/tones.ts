import type { Product, Verdict } from "../story/types";

export const PRODUCT_LABEL: Record<Product, string> = {
  shoplifting: "Shoplifting",
  "armed-robbery": "Armed Robbery",
};

/** Short label for how each story ended, used in the inbox history. */
export const VERDICT_LABEL: Record<Verdict, string> = {
  suspicious: "Supports the alert",
  benign: "Normal shopping",
  uncertain: "Needs a person",
  urgent: "Evidence attached",
  unavailable: "No findings",
};
