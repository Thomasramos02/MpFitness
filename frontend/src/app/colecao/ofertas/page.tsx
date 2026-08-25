"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ui/product-card";
import { ArrowRight, ArrowLeft, Flame } from "lucide-react";
import { useCatalogProducts } from "@/hooks/use-catalog-products";

export default function ColecaoOfertasPage() {
  const { products, loading, error } = useCatalogProducts();

  const discountedProducts = products
    .filter((p) => p.discount && p.discount > 0)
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
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-600 mb-4">
              <Flame className="h-4 w-4" />
              Ofertas Imperdíveis
            </span>
            <h1 className="text-4xl font-bold text-[#212121] mb-3">
              Melhores Ofertas da Temporada
            </h1>
            <p className="text-lg text-[#616161] max-w-2xl">
              Promoções ativas no site com os melhores descontos. Encontre as
              melhores oportunidades para economizar em produtos fitness de
              qualidade!
            </p>
          </div>
        </section>

        {/* Products Grid */}
        <section className="container mx-auto px-4 pb-16">
          {error && (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Produtos em oferta indisponíveis no momento.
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
              {discountedProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-lg text-[#616161] mb-6">
                    Nenhum produto em oferta no momento. Volte em breve!
                  </p>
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
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6 mb-12">
                    {discountedProducts.map((product) => (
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
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
