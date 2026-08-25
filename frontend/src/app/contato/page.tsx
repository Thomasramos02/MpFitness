"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Mail, MessageCircle, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function ContatoPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form data:", formData);
    alert("Obrigado pelo seu contato! Responderemos em breve.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-[#000000] py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full border border-[#FFC107]/35 bg-[#FFC107]/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFC107] mb-4">
                Suporte
              </span>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Entre em <span className="text-[#FFC107]">Contato</span>
              </h1>
              <p className="text-xl text-gray-300">
                Estamos aqui para ajudar! Dúvidas, sugestões ou reclamações?
                Envie sua mensagem e nossa equipe responderá no horário de
                funcionamento.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Info Cards */}
        <section className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* WhatsApp Card */}
            <a
              href="https://wa.me/5537988493019?text=Olá%20MP%20Fitness!%20Gostaria%20de%20tirar%20uma%20dúvida..."
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-[#EEEEEE] bg-white p-8 hover:shadow-lg hover:border-[#FFC107] transition-all duration-300 hover:-translate-y-1"
            >
              <div className="mb-4 inline-flex rounded-full bg-[#25D366] p-4">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-[#212121] mb-2">
                WhatsApp
              </h3>
              <p className="text-[#616161] mb-4">
                Chat rápido e direto. Resposta ágil durante o horário de
                funcionamento.
              </p>
              <p className="text-lg font-semibold text-[#FFA000] group-hover:text-[#FFC107]">
                (37) 98849-3019
              </p>
            </a>

            {/* Email Card */}
            <a
              href="mailto:gabrielsilvaferreira2604@gmail.com"
              className="group rounded-2xl border border-[#EEEEEE] bg-white p-8 hover:shadow-lg hover:border-[#FFC107] transition-all duration-300 hover:-translate-y-1"
            >
              <div className="mb-4 inline-flex rounded-full bg-[#FFC107] p-4">
                <Mail className="h-6 w-6 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-[#212121] mb-2">Email</h3>
              <p className="text-[#616161] mb-4">
                Envie sua mensagem e receba uma resposta detalhada em até 24
                horas.
              </p>
              <p className="text-lg font-semibold text-[#FFA000] group-hover:text-[#FFC107] break-all">
                gabrielsilvaferreira2604@gmail.com
              </p>
            </a>

            {/* Horário Card */}
            <div className="rounded-2xl border border-[#EEEEEE] bg-white p-8">
              <div className="mb-4 inline-flex rounded-full bg-[#2196F3] p-4">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-[#212121] mb-2">
                Horário de Atendimento
              </h3>
              <p className="text-[#616161] mb-4">
                Estamos disponíveis para atender suas dúvidas nos seguintes
                horários:
              </p>
              <div className="space-y-2">
                <p className="text-[#212121] font-semibold">
                  Segunda a Sexta:{" "}
                  <span className="text-[#FFA000]">09h às 18h</span>
                </p>
                <p className="text-[#212121] font-semibold">
                  Sábado: <span className="text-[#FFA000]">09h às 12h</span>
                </p>
                <p className="text-sm text-[#999] mt-4">
                  *Horário de Brasília (GMT-3)
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Form Section */}
        <section className="bg-white py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-[#212121] mb-4">
                  Envie sua mensagem
                </h2>
                <p className="text-lg text-[#616161]">
                  Preencha o formulário abaixo e nossa equipe entrará em contato
                  com você.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="name"
                      className="text-[#212121] font-semibold"
                    >
                      Nome Completo
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Seu nome"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="h-12 rounded-full border-[#EEEEEE] bg-[#FAFAFA]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-[#212121] font-semibold"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="h-12 rounded-full border-[#EEEEEE] bg-[#FAFAFA]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="subject"
                    className="text-[#212121] font-semibold"
                  >
                    Assunto
                  </Label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="Qual é o assunto?"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="h-12 rounded-full border-[#EEEEEE] bg-[#FAFAFA]"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="message"
                    className="text-[#212121] font-semibold"
                  >
                    Mensagem
                  </Label>
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Digite sua mensagem aqui..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full rounded-2xl border border-[#EEEEEE] bg-[#FAFAFA] p-4 text-[#212121] placeholder-gray-400 focus:outline-none focus:border-[#FFC107]"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 rounded-full bg-[#FFC107] font-semibold text-black hover:bg-[#FFA000] transition-colors"
                >
                  Enviar Mensagem
                </Button>
              </form>

              <p className="text-center text-sm text-[#999] mt-8">
                Nos comprometemos a responder todas as mensagens dentro de 24
                horas úteis. Para atendimento imediato, use WhatsApp.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-[#212121] mb-8">
              Perguntas Frequentes
            </h2>
            <div className="space-y-6">
              <details className="group rounded-2xl border border-[#EEEEEE] bg-white p-6 cursor-pointer hover:border-[#FFC107]">
                <summary className="flex items-center justify-between font-semibold text-[#212121]">
                  Como rastrear meu pedido?
                  <span className="group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-4 text-[#616161]">
                  Após o pagamento ser confirmado, você receberá um email com o
                  código de rastreamento. Também pode acompanhar em "Meus
                  Pedidos" em sua conta.
                </p>
              </details>

              <details className="group rounded-2xl border border-[#EEEEEE] bg-white p-6 cursor-pointer hover:border-[#FFC107]">
                <summary className="flex items-center justify-between font-semibold text-[#212121]">
                  Qual é a política de devolução?
                  <span className="group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-4 text-[#616161]">
                  Você tem 7 dias após receber o produto para solicitar
                  devolução. O item deve estar em perfeito estado, sem uso e com
                  embalagem original. Entre em contato conosco!
                </p>
              </details>

              <details className="group rounded-2xl border border-[#EEEEEE] bg-white p-6 cursor-pointer hover:border-[#FFC107]">
                <summary className="flex items-center justify-between font-semibold text-[#212121]">
                  Vocês fazem entregas internacionais?
                  <span className="group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-4 text-[#616161]">
                  No momento, realizamos apenas entregas em território
                  brasileiro. Converse conosco para discutir possibilidades
                  especiais.
                </p>
              </details>

              <details className="group rounded-2xl border border-[#EEEEEE] bg-white p-6 cursor-pointer hover:border-[#FFC107]">
                <summary className="flex items-center justify-between font-semibold text-[#212121]">
                  Quais são as formas de pagamento?
                  <span className="group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-4 text-[#616161]">
                  Aceitamos cartão de crédito, débito e PIX através do Mercado
                  Pago. Você pode parcelar em até 12x sem juros em cartão de
                  crédito.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
