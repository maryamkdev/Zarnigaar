import type { Metadata } from "next";
import { PageHeader } from "@/components/shop/page-header";
import { CategoryTabsGrid } from "@/components/shop/category-tabs-grid";
import { getNewArrivals } from "@/data/products";
import { toProductCardData } from "@/lib/product-card-data";

export const metadata: Metadata = { title: "New In" };

export default async function NewInPage() {
  const products = await getNewArrivals(60);

  return (
    <>
      <PageHeader title="New In" description="The latest additions to Zarnigaar." />
      <div className="container-page py-14">
        <CategoryTabsGrid products={products.map(product => ({ ...toProductCardData(product), category: product.category }))} />
      </div>
    </>
  );
}
