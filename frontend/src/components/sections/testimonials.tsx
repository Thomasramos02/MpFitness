"use client";

import { Quote, Star } from "lucide-react";

const testimonials = [
  {
    name: "Carlos Silva",
    role: "Cliente desde 2022",
    rating: 5,
    text: "Ganhei mais consistência na rotina e passei a confiar mais na qualidade dos suplementos. A entrega foi rápida e a experiência no site ficou simples de usar.",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=60",
  },
  {
    name: "Ana Rodrigues",
    role: "Atleta amadora",
    rating: 5,
    text: "O layout da loja está claro, os filtros ajudam muito no mobile e os produtos chegaram exatamente como anunciado. Hoje compro quase tudo por aqui.",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=60",
  },
  {
    name: "Pedro Santos",
    role: "Cliente recorrente",
    rating: 5,
    text: "A MP Fitness ficou com cara de marca premium. Consegui navegar bem no desktop e no celular, e o processo de compra ficou mais rápido do que antes.",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=160&auto=format&fit=crop&q=60",
  },
];

export function Testimonials() {
  return (
    <section className="bg-[#FAFAFA] py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-14">
          <span className="inline-flex rounded-full border border-[#FFC107]/40 bg-[#FFF5D6] px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#7A5A00]">
            Depoimentos reais
          </span>
          <h2
            className="mt-4 text-2xl text-[#212121] sm:text-4xl lg:text-5xl"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Quem compra na MP Fitness percebe a diferença no primeiro pedido.
          </h2>
          <p className="mt-4 hidden text-sm leading-7 text-[#616161] sm:block sm:text-base">
            Estrutura padrão, leitura clara e prova social forte para funcionar
            bem em qualquer tela.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 sm:gap-6">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.name}
              className="group flex h-full flex-col rounded-[28px] border border-[#E8E8E8] bg-white p-5 shadow-[0_18px_48px_rgba(0,0,0,0.06)] transition-transform duration-300 hover:-translate-y-1 sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={`h-4 w-4 ${
                        index < testimonial.rating
                          ? "fill-[#FFC107] text-[#FFC107]"
                          : "text-[#D9D9D9]"
                      }`}
                    />
                  ))}
                </div>
                <div className="rounded-full bg-[#111111] p-3 text-[#FFC107]">
                  <Quote className="h-4 w-4" />
                </div>
              </div>

              <p className="flex-1 text-sm leading-7 text-[#555555] sm:text-base">
                "{testimonial.text}"
              </p>

              <div className="mt-6 flex items-center gap-3 border-t border-[#F0F0F0] pt-5 sm:gap-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-[#FFE28A] sm:h-14 sm:w-14"
                />
                <div>
                  <p
                    className="text-base text-[#212121] sm:text-lg"
                    style={{ fontFamily: "var(--font-bebas)" }}
                  >
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-[#616161]">{testimonial.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
