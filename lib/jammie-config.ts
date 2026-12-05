/**
 * Central Jammie configuration.
 * Paste your exact Jammie build-kit values here before deploying.
 */

export const TEAM_TAG = "mini-jammie";

// Default referral link to Jammie's waitlist using TEAM_TAG.
// Replace with your exact build-kit waitlist URL if provided.
export const JAMMIE_WAITLIST_URL = `https://jammie.ai/?ref=${TEAM_TAG}`;

// Label displayed on the Jammie badge below the share row.
export const BADGE_LABEL = "baked with jammie.ai";

// Warm breakfast/toast aesthetic palette matching jammie.ai.
export const BRAND_COLORS = {
  cream: "#FDF5E2",
  butter: "#FFFDF7",
  crust: "#EFE2C4",
  ink: "#111111",
  toastGold: "#F5B700",
  cherryRed: "#D92534",
} as const;
