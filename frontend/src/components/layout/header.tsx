"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Package,
  Phone,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/contexts/cart-context";
import { useWishlist } from "@/contexts/wishlist-context";
import { PRODUCT_CATEGORIES, getCategoryHref } from "@/lib/product-categories";

const categoryNavigation = PRODUCT_CATEGORIES.map((category) => ({
  name: category.label,
  href: getCategoryHref(category),
}));

const navigation = [
  { name: "Início", href: "/" },
  {
    name: "Produtos",
    href: "/produtos",
    children: [
      { name: "Todos os produtos", href: "/produtos" },
      ...categoryNavigation,
    ],
  },
  { name: "Guia de compra", href: "/guia-compra" },
  { name: "Meus pedidos", href: "/meus-pedidos" },
  { name: "Sobre nós", href: "/sobre" },
  { name: "Contato", href: "/contato" },
];

const mobileNavigation = [
  { name: "Início", href: "/" },
  { name: "Produtos", href: "/produtos" },
  { name: "Guia de compra", href: "/guia-compra" },
  { name: "Meus pedidos", href: "/meus-pedidos" },
  { name: "Contato", href: "/contato" },
  {
    name: "Categorias",
    href: "#",
    children: [
      ...categoryNavigation,
    ],
  },
];

const adminNavigation = [
  { name: "Gerenciar produtos", href: "/admin/produtos" },
  { name: "Pedidos dos clientes", href: "/admin/pedidos" },
];

export function Header() {
  const { user, isAuthenticated, isAdmin, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [mobileSearchQuery, setMobileSearchQuery] = useState("");
  const { totalItems, setIsOpen: setCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const desktopNavigation = isAdmin
    ? [
        ...navigation,
        {
          name: "Admin",
          href: "/admin",
          children: adminNavigation,
        },
      ]
    : navigation;
  const mobileMenuNavigation = isAdmin
    ? [
        ...mobileNavigation,
        {
          name: "Área admin",
          href: "/admin",
          children: adminNavigation,
        },
      ]
    : mobileNavigation;

  const toggleMenu = (menuName: string) => {
    setExpandedMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((name) => name !== menuName)
        : [...prev, menuName],
    );
  };

  const handleSignOut = () => {
    signOut();
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      <div className="border-b border-white/5 bg-[#1A1A1A] px-4 py-2 text-white">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-[#FFC107]" />
            <span>(37) 98849-3019</span>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <Package className="h-4 w-4 text-[#FFC107]" />
            <span>Entrega rápida para todo o Brasil</span>
          </div>
          <div className="hidden items-center gap-2 text-gray-300 md:flex">
            <MapPin className="h-4 w-4 text-[#FFC107]" />
            <span>Pitangui - MG</span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#2A2A2A] bg-[#000000] px-4 py-4 text-white">
        <div className="container mx-auto flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFC107] text-lg font-extrabold text-black">
              MP
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold uppercase tracking-[0.08em] text-white md:text-xl">
                MP <span className="text-[#FFC107]">Fitness Store</span>
              </span>
              <span className="hidden text-xs uppercase tracking-[0.24em] text-gray-400 md:block">
                Suplementos, roupas e acessórios
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {desktopNavigation.map((item) => (
              <div key={item.name} className="relative group">
                <Link
                  href={item.href}
                  className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold uppercase tracking-[0.08em] text-gray-200 hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                >
                  {item.name}
                  {item.children && <ChevronDown className="h-4 w-4" />}
                </Link>
                {item.children && (
                  <div className="invisible absolute top-full left-0 z-50 mt-2 w-56 rounded-2xl border border-[#2A2A2A] bg-[#111111] p-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100">
                    {item.children.map((child) => (
                      <Link
                        key={child.name}
                        href={child.href}
                        className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button className="hidden rounded-full border border-[#2A2A2A] p-2.5 text-white hover:border-[#FFC107] hover:bg-[#FFC107]/10 hover:text-[#FFC107] md:flex">
              <Search className="h-6 w-6" />
            </button>

            <Link
              href="/wishlist"
              className="relative hidden rounded-full border border-[#2A2A2A] p-2.5 text-white hover:border-[#FFC107] hover:bg-[#FFC107]/10 hover:text-[#FFC107] md:flex"
            >
              <Heart className="h-6 w-6" />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#D32F2F] text-xs font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <div className="relative group hidden md:block">
              <button className="flex rounded-full border border-[#2A2A2A] p-2.5 text-white hover:border-[#FFC107] hover:bg-[#FFC107]/10 hover:text-[#FFC107]">
                <User className="h-6 w-6" />
              </button>
              <div className="invisible absolute top-full right-0 z-50 mt-2 w-48 rounded-2xl border border-[#2A2A2A] bg-[#111111] p-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100">
                {isAuthenticated ? (
                  <>
                    <p className="px-4 pt-3 pb-2 text-xs uppercase tracking-[0.14em] text-gray-400">
                      {user?.nome || "Minha conta"}
                    </p>
                    <Link
                      href="/conta"
                      className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                    >
                      Gerenciar conta
                    </Link>
                    <Link
                      href="/meus-pedidos"
                      className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                    >
                      Meus pedidos
                    </Link>
                    {isAdmin && (
                      <>
                        <div className="mx-4 my-2 h-px bg-[#2A2A2A]" />
                        {adminNavigation.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                          >
                            {item.name}
                          </Link>
                        ))}
                      </>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="block w-full rounded-xl px-4 py-3 text-left text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                    >
                      Sair
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                    >
                      Entrar
                    </Link>
                    <Link
                      href="/registro"
                      className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                    >
                      Criar conta
                    </Link>
                    <Link
                      href="/meus-pedidos"
                      className="block rounded-xl px-4 py-3 text-sm text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                    >
                      Meus pedidos
                    </Link>
                  </>
                )}
              </div>
            </div>

            <button
              onClick={() => setCartOpen(true)}
              className="relative rounded-full border border-[#2A2A2A] p-2.5 text-white hover:border-[#FFC107] hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFC107] text-xs font-bold text-black">
                {totalItems}
              </span>
            </button>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-[#FFC107]/10 hover:text-[#FFC107]"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[320px] overflow-y-auto border-[#2A2A2A] bg-[#000000] p-0 text-white"
                aria-describedby={undefined}
              >
                <div className="border-b border-[#1A1A1A] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-[#FFC107]">
                        Menu
                      </p>
                      <p className="mt-1 font-semibold">Navegação principal</p>
                    </div>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-1 rounded-full border border-[#2A2A2A] px-3 py-2 text-sm font-medium text-[#FFC107]"
                    >
                      Fechar <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center overflow-hidden rounded-full bg-white">
                    <input
                      type="text"
                      placeholder="Buscar produtos"
                      value={mobileSearchQuery}
                      onChange={(e) => setMobileSearchQuery(e.target.value)}
                      className="flex-1 px-4 py-3 text-black outline-none"
                    />
                    <button className="m-1 rounded-full bg-[#FFC107] p-3 text-black">
                      <Search className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col px-4 pb-8">
                  {isAuthenticated ? (
                    <div className="mt-4 rounded-2xl border border-[#2A2A2A] bg-[#111111] px-4 py-3 text-sm">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#FFC107]">
                        Conectado
                      </p>
                      <p className="mt-1 font-semibold text-white">
                        {user?.nome || "Cliente"}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {user?.email || ""}
                      </p>
                      <Link
                        href="/conta"
                        onClick={() => setIsOpen(false)}
                        className="mt-3 block rounded-full border border-[#2A2A2A] px-3 py-1.5 text-center text-xs font-semibold text-white hover:border-[#FFC107] hover:text-[#FFC107]"
                      >
                        Gerenciar conta
                      </Link>
                      {isAdmin && (
                        <div className="mt-3 space-y-2">
                          {adminNavigation.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setIsOpen(false)}
                              className="block rounded-full border border-[#2A2A2A] px-3 py-2 text-center text-xs font-semibold text-white hover:border-[#FFC107] hover:text-[#FFC107]"
                            >
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="mt-3 rounded-full border border-[#FFC107] px-3 py-1.5 text-xs font-semibold text-[#FFC107]"
                      >
                        Sair da conta
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <Link
                        href="/login"
                        onClick={() => setIsOpen(false)}
                        className="rounded-full border border-[#FFC107] px-4 py-3 text-center text-sm font-semibold text-[#FFC107]"
                      >
                        Entrar
                      </Link>
                      <Link
                        href="/registro"
                        onClick={() => setIsOpen(false)}
                        className="rounded-full bg-[#FFC107] px-4 py-3 text-center text-sm font-semibold text-black"
                      >
                        Cadastro
                      </Link>
                    </div>
                  )}

                  {mobileMenuNavigation
                    .filter((item) => !item.children)
                    .map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className="border-b border-[#1A1A1A] py-4 text-sm font-semibold uppercase tracking-[0.08em] text-white hover:text-[#FFC107]"
                      >
                        {item.name}
                      </Link>
                    ))}

                  {mobileMenuNavigation
                    .filter((item) => item.children)
                    .map((item) => (
                      <div
                        key={item.name}
                        className="border-b border-[#1A1A1A]"
                      >
                        <button
                          onClick={() => toggleMenu(item.name)}
                          className="flex w-full items-center justify-between py-4 text-sm font-semibold uppercase tracking-[0.08em] text-white hover:text-[#FFC107]"
                        >
                          <span>{item.name}</span>
                          <ChevronDown
                            className={`h-5 w-5 transition-transform ${
                              expandedMenus.includes(item.name)
                                ? "rotate-180"
                                : ""
                            }`}
                          />
                        </button>
                        {expandedMenus.includes(item.name) && item.children && (
                          <div className="flex flex-col gap-2 pb-4 pl-4">
                            {item.children.map((child) => (
                              <Link
                                key={child.name}
                                href={child.href}
                                onClick={() => setIsOpen(false)}
                                className="py-1 text-gray-400 hover:text-[#FFC107]"
                              >
                                {child.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                  <div className="mt-6 rounded-3xl border border-[#2A2A2A] bg-[#111111] p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-[#FFC107]">
                      Acesso rapido
                    </p>
                    <Link
                      href="/wishlist"
                      onClick={() => setIsOpen(false)}
                      className="mt-4 flex items-center justify-between text-white hover:text-[#FFC107]"
                    >
                      <span>Lista de desejos</span>
                      <span className="text-[#FFC107]">{wishlistCount}</span>
                    </Link>
                    <button
                      onClick={() => {
                        setCartOpen(true);
                        setIsOpen(false);
                      }}
                      className="mt-4 flex w-full items-center justify-between text-left text-white hover:text-[#FFC107]"
                    >
                      <span>Carrinho</span>
                      <span className="text-[#FFC107]">{totalItems}</span>
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
