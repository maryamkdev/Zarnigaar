import { codProvider } from "./cod";
import { advanceProvider } from "./advance";
import type { PaymentProvider } from "./types";

const providers: Record<string, PaymentProvider> = {
  cod: codProvider,
  online: advanceProvider,
};

export function getPaymentProvider(id: string): PaymentProvider {
  const provider = providers[id];
  if (!provider) throw new Error(`Unknown payment method: ${id}`);
  return provider;
}

export type { PaymentProvider, PaymentContext, PaymentInitResult } from "./types";
