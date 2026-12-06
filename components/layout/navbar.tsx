"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Search, User, Heart, ShoppingBag, Menu } from "lucide-react";
import { NAV_LINKS } from "./nav-links";
import { useCart, cartCount } from "@/hooks/use-cart";
import { useGuestWishlist } from "@/hooks/use-wishlist";

const Panels = dynamic(() => import("./navbar-panels").then(module => module.NavbarPanels), {
  ssr: false,
  loading: () => <span role="status" className="fixed right-5 top-24 z-50 bg-cream px-4 py-3 text-sm shadow">Opening…</span>,
});

function preloadPanels() { void import("./navbar-panels"); }
function preloadCart() { void import("@/components/cart/cart-drawer"); }

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panelsMounted, setPanelsMounted] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const searchTrigger = useRef<HTMLButtonElement>(null);

  const lines = useCart((s) => s.lines);
  const openCart = useCart((s) => s.open);
  const count = cartCount(lines);
  const wishlistCount = useGuestWishlist((s) => s.items.length);

  if (pathname?.startsWith("/admin")) return null;


  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-6">
          <button ref={menuTrigger} type="button" className="p-1 lg:hidden" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={mobileOpen} aria-controls={mobileOpen ? "mobile-navigation-dialog" : undefined} onPointerEnter={preloadPanels} onFocus={preloadPanels} onClick={() => { setPanelsMounted(true); setMobileOpen(open => !open); }}>
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                prefetch={false}
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium tracking-wide text-foreground/80 transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link prefetch={false} href="/" className="flex shrink-0 items-center" aria-label="Zarnigaar home">
          <Image src="/logo.png" alt="Zarnigaar" width={56} height={56} priority className="h-12 w-12 object-contain lg:h-14 lg:w-14" />
        </Link>

        <div className="flex flex-1 items-center justify-end gap-4">
          <button ref={searchTrigger} type="button" aria-label="Search" aria-haspopup="dialog" aria-expanded={searchOpen} aria-controls={searchOpen ? "site-search-dialog" : undefined} className="p-1" onPointerEnter={preloadPanels} onFocus={preloadPanels} onClick={() => { setPanelsMounted(true); setSearchOpen(open => !open); }}>
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </button>

          <Link prefetch={false} href="/account" aria-label="Account" className="hidden p-1 sm:block">
            <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>

          <Link prefetch={false} href="/wishlist" aria-label="Wishlist" className="relative p-1">
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {wishlistCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-cream">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button onPointerEnter={preloadCart} onFocus={preloadCart} onClick={openCart} aria-label="Cart" className="relative p-1">
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-cream">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
      {panelsMounted && <Panels mobileOpen={mobileOpen} searchOpen={searchOpen} setMobileOpen={setMobileOpen} setSearchOpen={setSearchOpen} menuTrigger={menuTrigger} searchTrigger={searchTrigger} />}
    </header>
  );
}
