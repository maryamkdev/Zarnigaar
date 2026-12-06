import Image from "next/image";
import heroImage from "@/public/hero-collection.jpeg";

export function Hero() {
  return (
    <section aria-label="Zarnigaar collection" className="overflow-hidden border-b border-border">
      <div className="relative aspect-[1600/612] w-full overflow-hidden bg-beige">
        <div className="hero-parallax absolute inset-0">
          <Image src={heroImage} alt="Six outfits displayed on mannequins in a green studio setting"
            fill sizes="100vw" loading="eager" fetchPriority="high" placeholder="blur" className="object-cover object-center" />
        </div>
      </div>
    </section>
  );
}
