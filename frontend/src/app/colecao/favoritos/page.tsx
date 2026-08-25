"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ui/product-card";
import { ArrowRight, ArrowLeft, Star } from "lucide-react";
import { useCatalogProducts } from "@/hooks/use-catalog-products";

export default function ColecaoFavoritosPage() {
  const { products, loading, error } = useCatalogProducts();

  const favoriteProducts = products
    .slice()
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 8)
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

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        {/* Breadcrumb & Header */}
        <section className="container mx-auto px-4 py-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#FFA000] hover:text-[#FFC107] mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>

          <div className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFC107]/40 bg-[#FFC107]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFA000] mb-4">
              <Star className="h-4 w-4" />
              Mais Vendidos
            </span>
            <h1 className="text-4xl font-bold text-[#212121] mb-3">
              Nossos Favoritos
            </h1>
            <p className="text-lg text-[#616161] max-w-2xl">
              Os produtos com maior saída e melhor aprovação dos nossos
              clientes. Produtos com maior saída da MP Fitness - confira as
              avaliações!
            </p>
          </div>
        </section>

        {/* Products Grid */}
        <section className="container mx-auto px-4 pb-16">
          {error && (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Produtos em coleção indisponíveis no momento.
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-96 rounded-2xl border border-[#EEEEEE] bg-white animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6 mb-12">
                {favoriteProducts.map((product) => (
                  <ProductCard key={product.id} {...product} />
                ))}
              </div>

              <div className="flex justify-center">
                <Button
                  asChild
                  className="bg-[#FFC107] text-black hover:bg-[#FFA000] rounded-full px-8 py-6 font-semibold"
                >
                  <Link href="/produtos">
                    Ver Catálogo Completo
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
