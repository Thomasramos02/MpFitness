"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { ProductCard } from "@/components/ui/product-card";
import { Button } from "@/components/ui/button";
import { useCatalogProducts } from "@/hooks/use-catalog-products";

export function ComboProducts() {
  const { products: catalogProducts, loading, error } = useCatalogProducts();

  const comboProducts = catalogProducts
    .filter((product) => product.isCombo === true)
    .slice(0, 8);

  if (comboProducts.length === 0 && !loading) {
    return null;
  }

  const mappedProducts = comboProducts.map((product) => ({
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

  const visibleProducts = loading ? [] : mappedProducts;

  return (
    <section className="bg-gradient-to-r from-[#673AB7] via-[#7B1FA2] to-[#512DA8] py-12 sm:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Package className="h-8 w-8 text-[#FFC107]" />
              <h2
                className="text-2xl font-bold text-white sm:text-3xl md:text-4xl"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                Combos Incríveis
              </h2>
            </div>
            <p className="hidden text-[#E0E0E0] sm:block">
              Aproveite nossos pacotes especiais com múltiplos produtos e preços
              incríveis!
            </p>
            <div className="mt-3 h-1 w-20 rounded-full bg-[#FFC107]" />
          </div>
          <Button
            asChild
            variant="outline"
            className="group hidden whitespace-nowrap rounded-full border-[#FFC107] bg-white px-6 text-[#212121] hover:bg-[#FFC107] hover:text-black sm:inline-flex"
          >
            <Link href="/produtos?filter=combo">
              Ver Todos os Combos
              <span className="ml-2 rounded-full bg-black p-1 text-white group-hover:bg-white group-hover:text-black">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </Button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Combos indisponíveis no momento.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
