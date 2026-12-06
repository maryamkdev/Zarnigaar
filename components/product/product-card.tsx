"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { badgeVariants } from "@/components/ui/badge-variants";
import { PlaceholderImage } from "@/components/shared/placeholder-image";
import { WishlistButton } from "@/components/product/wishlist-button";
import { ProductRating } from "@/components/product/star-rating";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/product-card-data";

const newBadgeClass = cn(badgeVariants(), "rounded-none bg-ink px-2.5 py-1 text-[10px] tracking-wider text-cream");
const saleBadgeClass = cn(badgeVariants(), "rounded-none bg-accent-rose px-2.5 py-1 text-[10px] tracking-wider text-ink");
const soldOutBadgeClass = cn(badgeVariants({ variant: "secondary" }), "rounded-none px-2.5 py-1 text-[10px] tracking-wider");

export function ProductCard({ product, sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw", prioritizeImage = false, deferImages = false }: { product: ProductCardData; sizes?: string; prioritizeImage?: boolean; deferImages?: boolean }) {
  const imageFrame = useRef<HTMLDivElement>(null);
  const [imagesEnabled, setImagesEnabled] = useState(!deferImages);
  const [hovered, setHovered] = useState(false);
  const [secondaryReady, setSecondaryReady] = useState(false);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1]?.url !== primaryImage?.url ? product.images[1] : undefined;
  const showSecondary = hovered && secondaryReady;
  const onSale = product.salePrice !== null && product.salePrice < product.price;

  useEffect(() => {
    const frame = imageFrame.current;
    if (!deferImages || imagesEnabled || !frame) return;
    // Native lazy loading can fetch an entire horizontal row. Observe the
    // clipped card instead, so off-screen photos do not compete with the LCP.
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setImagesEnabled(true);
      observer.disconnect();
    }, { rootMargin: "200px" });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [deferImages, imagesEnabled]);

  return (
    <div
      className="group flex flex-col"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div ref={imageFrame} className="relative aspect-[9/16] overflow-hidden bg-beige">
        <Link href={`/product/${product.slug}`} prefetch={false} aria-label={product.name} className="block h-full w-full">
          {primaryImage ? (
            <>
              {(!deferImages || imagesEnabled) && <Image
                src={primaryImage.url}
                alt={primaryImage.alt || product.name}
                fill
                sizes={sizes}
                loading={prioritizeImage ? "eager" : "lazy"}
                fetchPriority={prioritizeImage ? "high" : "auto"}
                className={`object-cover transition-opacity duration-500 ${showSecondary ? "opacity-0" : "opacity-100"}`}
              />}
              {deferImages && <noscript><Image src={primaryImage.url} alt={primaryImage.alt || product.name} fill sizes={sizes} loading="lazy" className="object-cover" /></noscript>}
              {(!deferImages || imagesEnabled) && secondaryImage && (hovered || secondaryReady) && (
                <Image
                  src={secondaryImage.url}
                  alt={secondaryImage.alt || product.name}
                  fill
                  sizes={sizes}
                  onLoad={() => setSecondaryReady(true)}
                  className={`object-cover transition-opacity duration-500 ${showSecondary ? "opacity-100" : "opacity-0"}`}
                />
              )}
            </>
          ) : (
            <PlaceholderImage seed={product.slug} className="h-full w-full" />
          )}
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNew && <span data-slot="badge" data-variant="default" className={newBadgeClass}>NEW</span>}
          {onSale && (
            <span data-slot="badge" data-variant="default" className={saleBadgeClass}>SALE</span>
          )}
          {product.isSoldOut && (
            <span data-slot="badge" data-variant="secondary" className={soldOutBadgeClass}>
              SOLD OUT
            </span>
          )}
        </div>

        <WishlistButton
          className="absolute right-3 top-3"
          product={{
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: primaryImage?.url ?? "",
            price: product.price,
            salePrice: product.salePrice,
          }}
        />
      </div>

      <Link href={`/product/${product.slug}`} prefetch={false} className="mt-3">
        <h3 className="font-heading text-[15px] leading-tight">{product.name}</h3>
        <div className="mt-1.5 flex items-center gap-2 text-sm">
          {onSale ? (
            <>
              <span className="font-medium text-foreground">{formatPrice(product.salePrice!)}</span>
              <span className="text-muted-foreground line-through">{formatPrice(product.price)}</span>
            </>
          ) : (
            <span className="font-medium text-foreground">{formatPrice(product.price)}</span>
          )}
        </div>
      </Link>
      <Link href={`/product/${product.slug}#reviews`} prefetch={false} className="mt-2 w-fit" aria-label={`Reviews for ${product.name}`}>
        <ProductRating averageRating={product.averageRating} reviewCount={product.reviewCount} />
      </Link>
    </div>
  );
}
