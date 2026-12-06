"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { NAV_LINKS } from "./nav-links";

export function NavbarPanels({ mobileOpen, searchOpen, setMobileOpen, setSearchOpen, menuTrigger, searchTrigger }: {
  mobileOpen: boolean;
  searchOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  menuTrigger: RefObject<HTMLButtonElement | null>;
  searchTrigger: RefObject<HTMLButtonElement | null>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  }

  return (
    <>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent id="mobile-navigation-dialog" side="left" finalFocus={menuTrigger} className="w-[85vw] max-w-sm bg-cream p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="flex items-center justify-between border-b border-border px-5 py-5">
            <Image src="/logo.png" alt="Zarnigaar" width={40} height={40} className="h-10 w-10 object-contain" />
            <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
          <nav className="flex flex-col px-5 py-4">
            {NAV_LINKS.map(link => (
              <Link key={link.href} prefetch={false} href={link.href} onClick={() => setMobileOpen(false)} className="border-b border-border/60 py-4 font-heading text-lg">{link.label}</Link>
            ))}
            {[{ href: "/account", label: "My Account" }, { href: "/wishlist", label: "Wishlist" }, { href: "/faq", label: "FAQ" }, { href: "/contact", label: "Contact" }].map(link => (
              <Link key={link.href} prefetch={false} href={link.href} onClick={() => setMobileOpen(false)} className="py-4 text-sm">{link.label}</Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
        <SheetContent id="site-search-dialog" side="top" initialFocus={searchInput} finalFocus={searchTrigger} className="bg-cream">
          <SheetTitle className="sr-only">Search</SheetTitle>
          <form onSubmit={submitSearch} className="container-page flex items-center gap-3 py-6">
            <Search className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            <Input ref={searchInput} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search products, categories, collections..." className="border-0 border-b border-border !bg-transparent px-0 text-base shadow-none focus-visible:ring-0" />
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
