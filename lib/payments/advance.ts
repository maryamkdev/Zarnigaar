import type { PaymentProvider } from "./types";

// Manual advance payments use the existing "online" database value.
// An order is recorded here; only an admin can mark its payment as paid.
export const advanceProvider: PaymentProvider = {
  id: "online",
  label: "Advance Payment (Instagram / Facebook)",
  async init() {
    return { status: "confirmed" };
  },
};
