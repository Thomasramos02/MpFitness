"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ui/product-card";
import { useCatalogProducts } from "@/hooks/use-catalog-products";

export function TrendingProducts() {
  const { products, loading, error } = useCatalogProducts();

  const trendingProducts = products
    .slice()
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4)
    .map((product) => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      originalPrice: product.originalPrice,
      discount: product.discount,
      rating: product.rating,
      reviews: product.reviews,
      image: product.image,
      href: `/produtos/${product.id}`,
      isCombo: product.isCombo,
    }));

  if (loading) {
    return (
      <section className="bg-white py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-[#212121] sm:text-3xl md:text-4xl">
                Produtos em Alta
              </h2>
              <div className="mt-3 h-1 w-20 rounded-full bg-[#FFC107]" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-96 rounded-2xl border border-[#EEEEEE] bg-[#FAFAFA] animate-pulse"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="mb-2 text-2xl font-bold text-[#212121] sm:text-3xl md:text-4xl">
              Produtos em Alta
            </h2>
            <p className="hidden text-[#616161] sm:block">
              Explore os produtos mais procurados do momento.
            </p>
            <div className="mt-3 h-1 w-20 rounded-full bg-[#FFC107]" />
          </div>
          <Button
            asChild
            variant="outline"
            className="group hidden whitespace-nowrap rounded-full border-[#FFC107] bg-white px-6 text-[#212121] hover:bg-[#FFC107] hover:text-black sm:inline-flex"
          >
            <Link href="/produtos">
              Ver Todos os Produtos
              <span className="ml-2 rounded-full bg-black p-1 text-white group-hover:bg-white group-hover:text-black">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </Button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Produtos em alta indisponíveis no momento.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
