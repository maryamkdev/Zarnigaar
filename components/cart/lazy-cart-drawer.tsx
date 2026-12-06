"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useCart } from "@/hooks/use-cart";

const Drawer = dynamic(() => import("./cart-drawer").then(module => module.CartDrawer), {
  ssr: false,
  loading: () => <span role="status" className="fixed right-5 top-24 z-50 bg-cream px-4 py-3 text-sm shadow">Opening bag…</span>,
});

export function LazyCartDrawer() {
  const isOpen = useCart(state => state.isOpen);
  const [hasOpened, setHasOpened] = useState(false);
  // Keep the loaded dialog mounted after its first use so closing transitions
  // and focus restoration still finish normally.
  if (isOpen && !hasOpened) setHasOpened(true);
  return hasOpened ? <Drawer /> : null;
}
