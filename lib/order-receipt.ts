import { createHmac, timingSafeEqual } from "node:crypto";

export const RECEIPT_MAX_AGE = 60 * 60 * 24 * 7;

export function signOrderReceipt(orderNumber: string, secret: string, now = Date.now()) {
  const expires = Math.floor(now / 1000) + RECEIPT_MAX_AGE;
  const signature = createHmac("sha256", secret).update(`${orderNumber}:${expires}`).digest("hex");
  return `${expires}.${signature}`;
}

export function verifyOrderReceipt(orderNumber: string, token: string | undefined, secret: string, now = Date.now()) {
  if (!token || !secret) return false;
  const match = /^(\d+)\.([a-f0-9]{64})$/.exec(token);
  if (!match || Number(match[1]) <= Math.floor(now / 1000)) return false;
  const expected = createHmac("sha256", secret).update(`${orderNumber}:${match[1]}`).digest();
  return timingSafeEqual(expected, Buffer.from(match[2], "hex"));
}
