"use client";

import Link from "next/link";

const banners = [
  {
    tag: "Edição Limitada",
    tagColor: "bg-[#FFC107] text-black",
    title: "Corra, enquanto durar o estoque",
    subtitle: "Seleção especial da semana",
    image:
      "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400&auto=format&fit=crop&q=60",
    bgColor: "bg-[#000000]",
    href: "/colecao/limitada",
  },
  {
    tag: "Mais Vendidos",
    tagColor: "bg-[#FFC107] text-black",
    title: "Nossos favoritos para você",
    subtitle: "Produtos com maior saída",
    image:
      "https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400&auto=format&fit=crop&q=60",
    bgColor: "bg-[#000000]",
    imageHighlight: true,
    href: "/colecao/favoritos",
  },
  {
    tag: "Ofertas Imperdíveis",
    tagColor: "bg-[#D32F2F] text-white",
    title: "Melhores ofertas da temporada",
    subtitle: "Promoções ativas no site",
    image:
      "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=400&auto=format&fit=crop&q=60",
    bgColor: "bg-[#000000]",
    href: "/colecao/ofertas",
  },
];

export function PromoBanners() {
  return (
    <section className="bg-[#FAFAFA] py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {banners.map((banner, index) => (
            <Link
              key={index}
              href={banner.href}
              className={`${banner.bgColor} group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[2rem] border border-[#2A2A2A] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.16)] md:min-h-[260px]`}
            >
              <div className="absolute inset-0 opacity-10">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                  }}
                />
              </div>

              <div className="relative z-10 max-w-[72%]">
                <span
                  className={`${banner.tagColor} mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold`}
                >
                  {banner.tag}
                </span>
                <h3 className="mb-2 text-2xl font-bold text-white md:text-3xl">
                  {banner.title}
                </h3>
                <p className="text-sm text-gray-400">{banner.subtitle}</p>
              </div>

              <div
                className={`relative mt-6 h-24 w-24 self-end overflow-hidden rounded-full shadow-md md:h-28 md:w-28 ${
                  banner.imageHighlight ? "bg-[#FFC107]" : "bg-white"
                }`}
              >
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
