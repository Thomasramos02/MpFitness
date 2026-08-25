"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ui/product-card";
import { Button } from "@/components/ui/button";
import { useCatalogProducts } from "@/hooks/use-catalog-products";

const filters = [
  { id: "all", name: "Todos os Produtos" },
  { id: "protein", name: "Proteínas" },
  { id: "pre-workout", name: "Pré-Treino" },
  { id: "post-workout", name: "Pós-Treino" },
  { id: "energy", name: "Energia" },
];

export function FeaturedProducts() {
  const [activeFilter, setActiveFilter] = useState("all");
  const { products: catalogProducts, loading, error } = useCatalogProducts();

  const mappedProducts = catalogProducts.slice(0, 12).map((product) => ({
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
    category:
      product.category === "suplementos"
        ? "protein"
        : product.category === "roupas-academia"
          ? "post-workout"
          : "energy",
  }));

  const filteredProducts =
    activeFilter === "all"
      ? mappedProducts
      : mappedProducts.filter((p) => p.category === activeFilter);

  const visibleProducts = loading ? [] : filteredProducts;

  return (
    <section className="bg-[#F5F5F5] py-12 sm:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              className="mb-2 text-2xl font-bold text-[#212121] sm:text-3xl md:text-4xl"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Produtos em Destaque
            </h2>
            <p className="hidden text-[#616161] sm:block">
              Descubra nossos produtos em destaque para impulsionar sua jornada
              fitness.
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

        <div className="-mx-4 mb-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0">
          <div className="flex min-w-max gap-3 sm:min-w-0 sm:flex-wrap">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-5 sm:text-base ${
                  activeFilter === filter.id
                    ? "bg-[#FFC107] text-black shadow-sm"
                    : "bg-white border border-[#EEEEEE] text-[#212121] hover:border-[#FFC107] hover:text-[#FFA000]"
                }`}
              >
                {filter.name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Produtos em destaque indisponíveis no momento.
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
