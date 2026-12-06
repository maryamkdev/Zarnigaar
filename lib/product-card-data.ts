import type { Product, ProductImage } from "@/types/catalog";

export type ProductCardData = Pick<Product,
  "id" | "slug" | "name" | "price" | "salePrice" | "isNew" | "isSoldOut" | "averageRating" | "reviewCount"
> & { images: Pick<ProductImage, "url" | "alt">[] };

// Client cards need two images and display fields. Keep descriptions, variant
// lists, SKU and the rest of the catalog record on the server until requested.
export function toProductCardData(product: ProductCardData): ProductCardData {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    salePrice: product.salePrice,
    isNew: product.isNew,
    isSoldOut: product.isSoldOut,
    averageRating: product.averageRating,
    reviewCount: product.reviewCount,
    images: product.images.slice(0, 2).map(({ url, alt }) => ({ url, alt })),
  };
}
