export const INSTAGRAM_USERNAME = "zarnigaarofficial";
export const INSTAGRAM_PROFILE_URL = `https://www.instagram.com/${INSTAGRAM_USERNAME}/`;
export const INSTAGRAM_DM_URL = `https://ig.me/m/${INSTAGRAM_USERNAME}`;

// Resolved from the shop's Facebook share link to its public Page ID.
export const FACEBOOK_PAGE_ID = "61596042146660";
export const FACEBOOK_PROFILE_URL = `https://www.facebook.com/people/Zarnigaar/${FACEBOOK_PAGE_ID}/`;
export const FACEBOOK_DM_URL = `https://m.me/${FACEBOOK_PAGE_ID}`;

export const ADVANCE_PAYMENT_CHANNELS = [
  { id: "instagram", label: "Instagram", recipient: `@${INSTAGRAM_USERNAME}`, chatUrl: INSTAGRAM_DM_URL, profileUrl: INSTAGRAM_PROFILE_URL },
  { id: "facebook", label: "Facebook", recipient: "Zarnigaar on Facebook", chatUrl: FACEBOOK_DM_URL, profileUrl: FACEBOOK_PROFILE_URL },
] as const;

export type AdvancePaymentChannel = typeof ADVANCE_PAYMENT_CHANNELS[number];

// Keep the existing database value so this works without a schema migration.
export const PAYMENT_METHOD_LABELS = {
  cod: "Cash on Delivery",
  online: "Advance Payment (Instagram / Facebook)",
} as const;
