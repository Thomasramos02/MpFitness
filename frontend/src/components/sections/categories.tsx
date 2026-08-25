"use client"

import Link from "next/link"
import { PRODUCT_CATEGORIES, getCategoryHref } from "@/lib/product-categories"

const categoryImages: Record<string, string> = {
  geral:
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&auto=format&fit=crop&q=60",
  "calcados-esportivos":
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=60",
  "roupas-academia":
    "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&auto=format&fit=crop&q=60",
  suplementos:
    "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400&auto=format&fit=crop&q=60",
  "acessorios-esportivos":
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop&q=60",
  equipamentos:
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&auto=format&fit=crop&q=60",
}

export function Categories() {
  return (
    <section className="bg-[#FAFAFA] py-12 sm:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center sm:mb-10">
          <h2 className="text-2xl font-bold text-[#212121] sm:text-3xl md:text-4xl">Categorias em destaque</h2>
          <p className="mx-auto mt-3 hidden max-w-2xl text-[#616161] sm:block">
            Navegue pelas linhas principais da loja com uma estrutura simples e clara em desktop e mobile.
          </p>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-[#FFC107] sm:w-20" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-6">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={getCategoryHref(category)}
              className="group flex flex-col items-center rounded-3xl border border-[#EEEEEE] bg-white p-3 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#FFC107] hover:shadow-[0_18px_30px_rgba(0,0,0,0.08)] sm:p-4"
            >
              <div className="relative mb-3 h-20 w-20 overflow-hidden rounded-full bg-[#F5F5F5] ring-4 ring-[#FFF8E1] sm:mb-4 sm:h-24 sm:w-24 md:h-28 md:w-28">
                <img
                  src={categoryImages[category.slug]}
                  alt={category.label}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <h3 className="text-sm font-bold text-[#212121] transition-colors group-hover:text-[#FFA000] sm:text-base">
                {category.label}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
