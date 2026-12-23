/**
 * Non-numeric plan attributes and feature matrices from the pricing grid V3.1 of 27 November 2026.
 * Single source of truth for qualitative plan comparison.
 */

export const planFeatures = {
  workflows: { solo: "standard", start: "standard", business: "advanced", professional: "advanced", enterprise: "custom" },
  api:       { solo: "standard", start: "standard", business: "standard", professional: "advanced", enterprise: "enterprise" },
  portal:    { solo: "option", start: "option", business: "option", professional: "included", enterprise: "included" },
  bi:        { solo: "option", start: "option", business: "option", professional: "included", enterprise: "included" },
  hosting:   { solo: "shared", start: "shared", business: "shared", professional: "shared", enterprise: "enterprise" },
};

export const planOrder = ["solo", "start", "business", "professional", "enterprise"];

export const levels = {
  solo: "standard",
  start: "standard",
  business: "standardPlus",
  professional: "priority",
  enterprise: "sla",
};
