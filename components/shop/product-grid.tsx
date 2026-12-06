import { ProductCard } from "@/components/product/product-card";
import { toProductCardData, type ProductCardData } from "@/lib/product-card-data";

export function ProductGrid({ products, prioritizeImages = true }: { products: ProductCardData[]; prioritizeImages?: boolean }) {
  if (products.length === 0) {
    return (
      <p className="py-24 text-center text-sm text-muted-foreground">
        No products found. Check back soon.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={toProductCardData(product)} prioritizeImage={prioritizeImages && index < 2} />
      ))}
    </div>
  );
}
