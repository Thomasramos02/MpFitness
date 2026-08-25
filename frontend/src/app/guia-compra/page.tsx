"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { useCatalogProducts } from "@/hooks/use-catalog-products";

const guides = [
  {
    id: "emagrecimento",
    title: "Emagrecimento",
    focus:
      "Deficit calorico sustentavel, energia para treino e adesao ao plano.",
    strategy: [
      "Priorize proteina e saciedade ao longo do dia.",
      "Inclua cardio estrategico 3 a 5x por semana.",
      "Monitore medidas e nao apenas peso da balanca.",
    ],
    categories: ["suplementos", "roupas"],
  },
  {
    id: "ganho-massa",
    title: "Ganho de massa",
    focus: "Superavit controlado com progressao de carga e recuperacao.",
    strategy: [
      "Aumente calorias gradualmente com proteina suficiente.",
      "Treine com progressao de carga semanal.",
      "Garanta sono e recuperacao para hipertrofia.",
    ],
    categories: ["suplementos", "tenis"],
  },
  {
    id: "performance",
    title: "Performance",
    focus: "Mais potencia, resistencia e constancia de treino.",
    strategy: [
      "Combine periodizacao de intensidade e volume.",
      "Use pre e pos-treino de forma consistente.",
      "Monitore tempos, cargas e percepcao de esforco.",
    ],
    categories: ["suplementos", "tenis"],
  },
  {
    id: "bem-estar",
    title: "Bem-estar",
    focus: "Energia, rotina ativa e saude a longo prazo.",
    strategy: [
      "Crie rotina simples e sustentavel com treinos curtos.",
      "Mantenha hidratacao e refeicoes equilibradas.",
      "Acompanhe evolucao por consistencia mensal.",
    ],
    categories: ["roupas", "suplementos"],
  },
  {
    id: "treino-casa",
    title: "Treino em casa",
    focus: "Praticidade para manter frequencia sem academia.",
    strategy: [
      "Monte kit basico de treino e espaco dedicado.",
      "Use blocos de 20-40 min com progressao semanal.",
      "Planeje agenda fixa para manter disciplina.",
    ],
    categories: ["roupas", "tenis"],
  },
] as const;

export default function GuiaCompraPage() {
  const { products, loading, error } = useCatalogProducts();

  function filterProductsByCategories(categories: readonly string[]) {
    return products
      .filter((item) => categories.includes(item.category))
      .slice(0, 3);
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Header />

      <main className="container mx-auto px-4 py-10">
        <section className="rounded-4xl border border-[#EDEDED] bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6A00]">
            Guia de compra
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#212121] md:text-4xl">
            Escolha o melhor stack para seu objetivo fitness
          </h1>
          <p className="mt-3 max-w-3xl text-gray-600">
            Trilha pratica por objetivo para acelerar sua decisao de compra e
            evitar produtos fora do seu momento.
          </p>
        </section>

        <section className="mt-8 space-y-6">
          {loading && (
            <div className="rounded-3xl border border-[#EDEDED] bg-white p-6 text-sm text-gray-500">
              Carregando produtos recomendados...
            </div>
          )}

          {error && (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
              Nao foi possivel carregar produtos recomendados no momento.
            </div>
          )}

          {guides.map((guide) => {
            const recommended = filterProductsByCategories(guide.categories);
            return (
              <article
                key={guide.id}
                className="rounded-3xl border border-[#EDEDED] bg-white p-6 md:p-8"
              >
                <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                  <div>
                    <h2 className="text-2xl font-bold text-[#212121]">
                      {guide.title}
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">{guide.focus}</p>

                    <h3 className="mt-5 text-sm font-semibold uppercase tracking-[0.12em] text-gray-500">
                      Estrategia recomendada
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-gray-700 list-disc pl-5">
                      {guide.strategy.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>

                    <Button
                      asChild
                      className="mt-6 bg-[#FFC107] text-black hover:bg-[#FFA000]"
                    >
                      <Link href="/produtos">
                        Montar carrinho para {guide.title.toLowerCase()}
                      </Link>
                    </Button>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-gray-500">
                      Produtos recomendados
                    </h3>
                    <div className="mt-3 grid gap-3 md:grid-cols-3">
                      {recommended.map((item) => (
                        <Link
                          key={item.id}
                          href={`/produtos/${item.id}`}
                          className="rounded-xl border border-[#EDEDED] p-3 transition hover:border-[#FFC107]"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-28 w-full rounded-lg object-cover"
                          />
                          <p className="mt-2 line-clamp-2 text-sm font-semibold text-[#212121]">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            R$ {item.price.toFixed(2)}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}
