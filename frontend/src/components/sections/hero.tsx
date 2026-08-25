"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const slides = [
  {
    title: "Transforme sua rotina com",
    highlight: "suplementos premium",
    description:
      "Seleção de produtos para desempenho, recuperação e consistência no dia a dia de quem leva a evolução a sério.",
    image:
      "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Treine com mais confiança usando",
    highlight: "roupas e acessórios",
    description:
      "Conforto, estilo e funcionalidade para acompanhar seus treinos sem abrir mão da identidade da marca.",
    image:
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Ganhe estabilidade com",
    highlight: "tênis para performance",
    description:
      "Modelos voltados para musculação, corrida e treino funcional, com visual forte e foco em resultado.",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&auto=format&fit=crop&q=80",
  },
];

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#000000]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,193,7,0.2),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.82),rgba(0,0,0,0.62))]" />

      <div className="container mx-auto px-4 py-10 md:py-20">
        <div className="grid items-center gap-8 lg:min-h-135 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="z-10 space-y-5 text-center text-white lg:text-left">
            <span className="inline-flex rounded-full border border-[#FFC107]/35 bg-[#FFC107]/12 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FFC107] sm:text-xs">
              Transforme seu corpo
            </span>

            <h1 className="mx-auto max-w-xl text-3xl font-bold leading-tight md:text-5xl lg:mx-0 lg:text-6xl">
              {slides[currentSlide].title}
              <br />
              <span className="text-[#FFC107]">
                {slides[currentSlide].highlight}
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base md:text-lg lg:mx-0">
              {slides[currentSlide].description}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Button
                asChild
                className="rounded-full bg-[#FFC107] px-7 py-6 font-semibold text-black hover:bg-[#FFA000] sm:w-auto"
              >
                <Link href="/produtos">Explorar produtos</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-white/25 bg-white/5 px-7 py-6 font-semibold text-white hover:border-[#FFC107] hover:bg-[#FFC107]/10 hover:text-[#FFC107] sm:w-auto"
              >
                <Link href="/produtos">Ver ofertas</Link>
              </Button>
            </div>

            <div className="hidden max-w-2xl grid-cols-3 gap-3 pt-3 text-sm md:grid">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-extrabold text-[#FFC107]">
                  Entrega
                </p>
                <p className="mt-1 text-gray-300">Rapida e segura</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-extrabold text-[#FFC107]">12x</p>
                <p className="mt-1 text-gray-300">Sem juros</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-extrabold text-[#FFC107]">Top</p>
                <p className="mt-1 text-gray-300">Marcas fitness</p>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            <div className="relative z-10 h-80 w-full max-w-[20rem] overflow-hidden rounded-3xl border border-[#FFC107]/35 bg-white/5 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:h-90 sm:max-w-[24rem] md:h-115 md:w-100 md:max-w-none md:rounded-4xl md:p-3">
              {slides.map((slide, index) => {
                const isActive = index === currentSlide;
                return (
                  <div
                    key={slide.image}
                    aria-hidden={!isActive}
                    className={`absolute inset-3 overflow-hidden rounded-3xl transition-[opacity,transform] duration-700 ease-out will-change-transform ${
                      isActive
                        ? "opacity-100 translate-x-0 scale-100"
                        : "pointer-events-none opacity-0 translate-x-4 scale-[0.98]"
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="h-full w-full object-cover"
                      loading={isActive ? "eager" : "lazy"}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
