import type { Metadata } from "next";
import { PageHeader } from "@/components/shop/page-header";
import { ProductGrid } from "@/components/shop/product-grid";
import { getProductsByCategory } from "@/data/products";

export const metadata: Metadata = { title: "Solids" };

export default async function WomenPage() {
  const products = await getProductsByCategory("clothing", 48);

  return (
    <>
      <PageHeader title="Solids" description="Explore our solids collection. See each article for its individual details." />
      <div className="container-page py-14">
        <ProductGrid products={products} />
      </div>
    </>
  );
}
