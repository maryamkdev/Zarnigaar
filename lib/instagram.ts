export const INSTAGRAM_USERNAME = "zarnigaarofficial";
export const INSTAGRAM_PROFILE_URL = `https://www.instagram.com/${INSTAGRAM_USERNAME}/`;
export const INSTAGRAM_DM_URL = `https://ig.me/m/${INSTAGRAM_USERNAME}`;

// Keep the existing database value so this works without a schema migration.
export const PAYMENT_METHOD_LABELS = {
  cod: "Cash on Delivery",
  online: "Advance Payment (Instagram)",
} as const;
