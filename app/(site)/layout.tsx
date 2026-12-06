import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LazyCartDrawer } from "@/components/cart/lazy-cart-drawer";

export const revalidate = 60;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <LazyCartDrawer />
    </>
  );
}
