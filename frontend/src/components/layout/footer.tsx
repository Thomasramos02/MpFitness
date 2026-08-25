"use client";

import Link from "next/link";
import { Clock3, Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { PRODUCT_CATEGORIES, getCategoryHref } from "@/lib/product-categories";

const productLinks = [
  { name: "Todos os produtos", href: "/produtos" },
  ...PRODUCT_CATEGORIES.map((category) => ({
    name: category.label,
    href: getCategoryHref(category),
  })),
  { name: "Carrinho", href: "/carrinho" },
];

const institutionalLinks = [
  { name: "Sobre nós", href: "/sobre" },
  { name: "Meus pedidos", href: "/meus-pedidos" },
  { name: "Política de privacidade", href: "/privacidade" },
  { name: "Checkout", href: "/checkout" },
];

const socialLinks = [
  { name: "Facebook", icon: Facebook, href: "#" },
  { name: "Instagram", icon: Instagram, href: "#" },
];

export function Footer() {
  return (
    <footer className="bg-[#000000] text-white">
      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFC107] text-lg font-extrabold text-black">
                MP
              </div>
              <div>
                <span className="block text-xl font-extrabold uppercase tracking-[0.08em] text-white">
                  MP <span className="text-[#FFC107]">Fitness Store</span>
                </span>
              </div>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-gray-400">
              Sua jornada fitness começa aqui. Produtos de qualidade,
              atendimento próximo e entrega rápida para todo o Brasil.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => (
                <Link
                  key={social.name}
                  href={social.href}
                  className="rounded-full bg-white/10 p-3 text-white hover:bg-[#FFC107] hover:text-black"
                  aria-label={social.name}
                >
                  <social.icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-bold uppercase tracking-[0.12em] text-[#FFC107]">
              Produtos
            </h3>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-300 hover:text-[#FFC107]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-bold uppercase tracking-[0.12em] text-[#FFC107]">
              Institucional
            </h3>
            <ul className="space-y-3">
              {institutionalLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-300 hover:text-[#FFC107]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-bold uppercase tracking-[0.12em] text-[#FFC107]">
              Atendimento
            </h3>
            <div className="space-y-4 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#FFC107]" />
                <span>
                  Rua Alipio Bahia, 7, Loja 3, Bairro Chapadao, Pitangui - MG
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#FFC107]" />
                <span>(37) 98849-3019</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#FFC107]" />
                <span>gabrielsilvaferreira2604@gmail.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock3 className="h-4 w-4 text-[#FFC107]" />
                <span>Seg a Sex: 09h às 18h | Sab: 09h às 12h</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-5 md:flex-row">
          <p className="text-sm text-gray-400">
            (c) 2026 <span className="text-[#FFC107]">MP Fitness Store</span>.
            Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-3">
            <div className="rounded bg-white px-3 py-1.5 text-xs font-bold text-black">
              VISA
            </div>
            <div className="rounded bg-white px-3 py-1.5 text-xs font-bold text-black">
              MASTER
            </div>
            <div className="rounded bg-white px-3 py-1.5 text-xs font-bold text-black">
              PIX
            </div>
            <div className="rounded bg-[#FFC107] px-3 py-1.5 text-xs font-bold text-black">
              12x sem juros
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
