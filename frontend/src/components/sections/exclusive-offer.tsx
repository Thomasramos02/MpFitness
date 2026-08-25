"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgePercent, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

const benefits = [
  {
    icon: Truck,
    title: "Entrega ágil",
    text: "Pedidos aprovados até o fim do dia saem com prioridade na expedição.",
  },
  {
    icon: ShieldCheck,
    title: "Compra segura",
    text: "Pagamento protegido e processo mais claro tanto no desktop quanto no mobile.",
  },
];

export function ExclusiveOffer() {
  const [timeLeft, setTimeLeft] = useState({
    days: 30,
    hours: 12,
    minutes: 45,
    seconds: 30,
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = { ...prev };

        if (next.seconds > 0) {
          next.seconds -= 1;
          return next;
        }

        next.seconds = 59;
        if (next.minutes > 0) {
          next.minutes -= 1;
          return next;
        }

        next.minutes = 59;
        if (next.hours > 0) {
          next.hours -= 1;
          return next;
        }

        next.hours = 23;
        if (next.days > 0) {
          next.days -= 1;
        }

        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#050505] py-12 sm:py-16 lg:py-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,193,7,0.24),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.03),transparent_45%)]" />

      <div className="container relative z-10 mx-auto px-4">
        <div className="grid items-center gap-6 overflow-hidden rounded-4xl border border-white/10 bg-white/4 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)] backdrop-blur-sm lg:grid-cols-[1.15fr_0.85fr] lg:gap-8 lg:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFC107]/40 bg-[#FFC107]/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#FFD54F]">
              <BadgePercent className="h-4 w-4" />
              Oferta exclusiva
            </span>

            <h2
              className="mt-5 text-3xl text-white sm:text-4xl lg:text-6xl"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Novos produtos com <span className="text-[#FFC107]">20% OFF</span>{" "}
              para acelerar sua rotina.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Estruturei este bloco para seguir o mesmo padrao do restante da
              home: titulo forte, oferta clara e CTA evidente, sem quebrar no
              mobile.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div
                    key={benefit.title}
                    className="rounded-2xl border border-white/10 bg-black/25 p-4"
                  >
                    <div className="mb-3 inline-flex rounded-full bg-[#FFC107] p-2 text-black">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/70">
                      {benefit.text}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                className="h-12 rounded-full bg-[#FFC107] px-6 text-sm font-semibold text-black hover:bg-[#FFA000]"
              >
                <Link href="/produtos">
                  Comprar agora
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-full border-white/25 bg-transparent px-6 text-sm font-semibold text-white hover:border-[#FFC107] hover:bg-[#FFC107] hover:text-black"
              >
                <Link href="/produtos">Ver catalogo</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[28px] border border-white/10 bg-white px-5 py-6 shadow-[0_24px_50px_rgba(0,0,0,0.22)]">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7A5A00]">
                Encerramento da campanha
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { value: timeLeft.days, label: "Dias" },
                  { value: timeLeft.hours, label: "Horas" },
                  { value: timeLeft.minutes, label: "Min" },
                  { value: timeLeft.seconds, label: "Seg" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-[#EFE7CC] bg-[#FFF8E1] px-3 py-4 text-center"
                  >
                    <p
                      className="text-3xl text-[#212121]"
                      style={{ fontFamily: "var(--font-bebas)" }}
                    >
                      {String(item.value).padStart(2, "0")}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#7B7B7B]">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden gap-4 sm:grid sm:grid-cols-3 lg:grid xl:grid-cols-3">
              <img
                src="https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=260&auto=format&fit=crop&q=60"
                alt="Suplemento premium"
                className="h-52 w-full rounded-3xl object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=260&auto=format&fit=crop&q=60"
                alt="Linha de suplementos"
                className="h-52 w-full rounded-3xl object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1594381898411-846e7d193883?w=260&auto=format&fit=crop&q=60"
                alt="Produto em destaque"
                className="h-52 w-full rounded-3xl object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
