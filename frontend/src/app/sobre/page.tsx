import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";
import { CheckCircle, Award, Zap } from "lucide-react";

export default function SobrePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-[#000000] py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full border border-[#FFC107]/35 bg-[#FFC107]/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFC107] mb-4">
                Institucional
              </span>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Sobre a <span className="text-[#FFC107]">MP Fitness</span>
              </h1>
              <p className="text-xl text-gray-300">
                Sua loja confiável para roupas, calçados e acessórios esportivos
                de primeira qualidade. Desde 2020, impulsionando atletas e
                entusiastas do fitness com produtos premium.
              </p>
            </div>
          </div>
        </section>

        {/* About Content */}
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-4xl mx-auto">
            {/* Who We Are */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-[#212121] mb-6">
                Quem Somos
              </h2>
              <p className="text-lg text-[#616161] mb-4 leading-8">
                A MP Fitness é uma loja especializada em roupas, calçados
                esportivos e acessórios para fitness, treino funcional e
                corrida. Nascemos com a missão de oferecer produtos de qualidade
                premium que acompanhem sua jornada de performance e estilo.
              </p>
              <p className="text-lg text-[#616161] leading-8">
                Trabalhamos com as melhores marcas do mercado fitness,
                garantindo autenticidade e qualidade em cada peça. Nosso
                compromisso é proporcionar a melhor experiência de compra online
                com atendimento diferenciado e suporte próximo ao cliente.
              </p>
            </div>

            {/* Our Values */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-[#212121] mb-8">
                Nossos Valores
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="rounded-2xl border border-[#EEEEEE] bg-white p-8">
                  <div className="mb-4 inline-flex rounded-full bg-[#FFC107] p-3">
                    <Award className="h-6 w-6 text-black" />
                  </div>
                  <h3 className="text-xl font-bold text-[#212121] mb-3">
                    Qualidade Premium
                  </h3>
                  <p className="text-[#616161]">
                    Selecionamos cuidadosamente cada produto para garantir
                    durabilidade, conforto e performance no seu treino.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#EEEEEE] bg-white p-8">
                  <div className="mb-4 inline-flex rounded-full bg-[#FFC107] p-3">
                    <Zap className="h-6 w-6 text-black" />
                  </div>
                  <h3 className="text-xl font-bold text-[#212121] mb-3">
                    Performance
                  </h3>
                  <p className="text-[#616161]">
                    Todos os nossos produtos são desenvolvidos para
                    potencializar seu desempenho e conforto, seja em musculação,
                    corrida ou treino funcional.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#EEEEEE] bg-white p-8">
                  <div className="mb-4 inline-flex rounded-full bg-[#FFC107] p-3">
                    <CheckCircle className="h-6 w-6 text-black" />
                  </div>
                  <h3 className="text-xl font-bold text-[#212121] mb-3">
                    Confiabilidade
                  </h3>
                  <p className="text-[#616161]">
                    Transparência total nas informações de produtos, prazos de
                    entrega e suporte ao cliente sempre disponível.
                  </p>
                </div>
              </div>
            </div>

            {/* Why Choose Us */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-[#212121] mb-8">
                Por Que Escolher a MP Fitness?
              </h2>
              <ul className="space-y-4">
                <li className="flex gap-4 items-start">
                  <CheckCircle
                    className="h-6 w-6 text-[#FFC107] mt-1"
                    style={{ flexShrink: 0 }}
                  />
                  <div>
                    <h4 className="font-bold text-[#212121] mb-1">
                      Catálogo Completo
                    </h4>
                    <p className="text-[#616161]">
                      Roupas, calçados e acessórios para todos os tipos de
                      treino e ocasiões.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <CheckCircle
                    className="h-6 w-6 text-[#FFC107] mt-1"
                    style={{ flexShrink: 0 }}
                  />
                  <div>
                    <h4 className="font-bold text-[#212121] mb-1">
                      Marcas Confiáveis
                    </h4>
                    <p className="text-[#616161]">
                      Parceria com as principais marcas fitness do mercado.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <CheckCircle
                    className="h-6 w-6 text-[#FFC107] mt-1"
                    style={{ flexShrink: 0 }}
                  />
                  <div>
                    <h4 className="font-bold text-[#212121] mb-1">
                      Entrega Rápida
                    </h4>
                    <p className="text-[#616161]">
                      Pedidos aprovados saem com prioridade na expedição.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <CheckCircle
                    className="h-6 w-6 text-[#FFC107] mt-1"
                    style={{ flexShrink: 0 }}
                  />
                  <div>
                    <h4 className="font-bold text-[#212121] mb-1">
                      Parcelamento
                    </h4>
                    <p className="text-[#616161]">
                      Até 12x sem juros para facilitar sua compra.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <CheckCircle
                    className="h-6 w-6 text-[#FFC107] mt-1"
                    style={{ flexShrink: 0 }}
                  />
                  <div>
                    <h4 className="font-bold text-[#212121] mb-1">
                      Suporte Dedicado
                    </h4>
                    <p className="text-[#616161]">
                      Atendimento via WhatsApp e email com horário especial.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* CTA */}
            <div className="rounded-2xl border border-[#EEEEEE] bg-white p-8 text-center">
              <h3 className="text-2xl font-bold text-[#212121] mb-4">
                Pronto para começar sua jornada fitness?
              </h3>
              <p className="text-[#616161] mb-6">
                Explore nosso catálogo completo e encontre os produtos perfeitos
                para você.
              </p>
              <Link
                href="/produtos"
                className="inline-flex items-center justify-center rounded-full bg-[#FFC107] px-8 py-3 font-semibold text-black hover:bg-[#FFA000] transition-colors"
              >
                Explorar Catálogo
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
