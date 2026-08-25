import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Categories } from "@/components/sections/categories";
import { FeaturedProducts } from "@/components/sections/featured-products";
import { PromoBanners } from "@/components/sections/promo-banners";
import { TrendingProducts } from "@/components/sections/trending-products";
import { WhyChooseUs } from "@/components/sections/why-choose-us";
import { ExclusiveOffer } from "@/components/sections/exclusive-offer";
import { Testimonials } from "@/components/sections/testimonials";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <Categories />
        <FeaturedProducts />
        <PromoBanners />
        <TrendingProducts />
        <WhyChooseUs />
        <ExclusiveOffer />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
}
