import { Gift, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Entrega Rápida",
    description:
      "Envio ágil para que seu pedido chegue sem complicação em qualquer etapa da rotina.",
  },
  {
    icon: Gift,
    title: "Embalagem Especial",
    description:
      "Apresentação forte e organizada para valorizar a experiência de compra da marca.",
  },
  {
    icon: ShieldCheck,
    title: "Garantia de Qualidade",
    description:
      "Produtos selecionados com foco em confianca, desempenho e consistencia.",
  },
  {
    icon: RotateCcw,
    title: "Suporte Pós-Compra",
    description:
      "Fluxo mais simples para atendimento e resolução quando o cliente precisar.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-[#F5F5F5] py-12 sm:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center lg:text-left">
          <h2 className="mb-2 text-2xl font-bold text-[#212121] sm:text-3xl md:text-4xl">
            Por que nos escolher
          </h2>
          <p className="mx-auto hidden max-w-2xl text-[#616161] sm:block lg:mx-0">
            Experimente qualidade, clareza no processo e uma apresentação mais
            organizada da loja em todos os dispositivos.
          </p>
          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-[#FFC107] lg:mx-0" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-[2rem] border border-[#EEEEEE] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#FFC107] hover:shadow-[0_18px_30px_rgba(0,0,0,0.08)] sm:p-6"
            >
              <div className="mb-4 w-fit rounded-full bg-[#FFF8E1] p-3 text-[#000000] ring-1 ring-[#FFC107]/35 sm:p-4">
                <feature.icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-[#212121] sm:text-xl">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#616161] sm:text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
