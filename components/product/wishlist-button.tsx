"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { cn } from "cn";
import { toggleWishlistItem } from "@/actions/wishlist";
import { useGuestWishlist } from "@/hooks/use-wishlist";
import type { WishlistLine } from "@/types/cart";

interface WishlistButtonProps {
  product: WishlistLine;
  className?: string;
  initialActive?: boolean;
}

export function WishlistButton({ product, className, initialActive }: WishlistButtonProps) {
  const [authedActive, setAuthedActive] = useState<boolean | null>(initialActive ?? null);
  const [pending, startTransition] = useTransition();
  const guestHas = useGuestWishlist((s) => s.has(product.productId));
  const guestToggle = useGuestWishlist((s) => s.toggle);

  const active = authedActive ?? guestHas;

  function handleClick() {
    // Cookie presence is only a routing hint. The server action validates the
    // session before reading or changing an account wishlist.
    const hasSessionCookie = document.cookie.split(";").some(cookie =>
      /^sb-[^=;]+-auth-token(?:\.\d+)?=/.test(cookie.trim()));
    if (hasSessionCookie) {
      setAuthedActive(!active);
      startTransition(async () => {
        try {
          const result = await toggleWishlistItem(product.productId);
          if (result.ok) setAuthedActive(result.state === "added");
          else if (result.reason === "unauthenticated") {
            setAuthedActive(null);
            guestToggle(product);
          } else setAuthedActive(active);
        } catch {
          setAuthedActive(active);
        }
      });
    } else {
      setAuthedActive(null);
      guestToggle(product);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-foreground shadow-sm transition-colors hover:bg-cream",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", active && "fill-foreground")} strokeWidth={1.5} />
    </button>
  );
}
