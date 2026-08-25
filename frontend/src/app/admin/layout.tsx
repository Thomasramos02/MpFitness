"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Produtos", href: "/admin/produtos", icon: Package },
  { name: "Pedidos", href: "/admin/pedidos", icon: ShoppingCart },
  { name: "Clientes", href: "/admin/clientes", icon: Users },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isAdmin, isBootstrapping, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isBootstrapping) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/admin")}`);
      return;
    }

    if (!isAdmin) {
      router.replace("/403");
    }
  }, [isAdmin, isAuthenticated, isBootstrapping, pathname, router]);

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex h-full flex-col ${mobile ? "" : "w-64"}`}>
      <div className="border-b border-gray-800 p-6">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-white">
            MP<span className="text-[#FFC107]">Fitness</span>
          </span>
        </Link>
        <p className="mt-1 text-xs text-gray-500">Painel Administrativo</p>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => mobile && setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                isActive
                  ? "bg-[#FFC107] text-black"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-800 p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC107]">
            <span className="font-bold text-black">A</span>
          </div>
          <div>
            <p className="font-medium text-white">Administrador</p>
            <p className="text-xs text-gray-500">Painel de Controle</p>
            <p className="text-xs text-gray-400 mt-2">Sistema Integrado</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={signOut}
          className="w-full justify-start border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </div>
    </div>
  );

  if (isBootstrapping) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#F5F5F5]"
        suppressHydrationWarning
      >
        <p className="text-sm text-gray-500">Carregando painel...</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5]" suppressHydrationWarning>
      <aside className="hidden border-r border-gray-800 bg-[#111111] lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <Sidebar />
      </aside>

      <div className="sticky top-0 z-40 flex items-center gap-4 border-b border-gray-800 bg-[#111111] px-4 py-4 lg:hidden">
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-64 border-gray-800 bg-[#111111] p-0"
            aria-describedby={undefined}
          >
            <SheetTitle className="sr-only">Menu de Navegacao</SheetTitle>
            <Sidebar mobile />
          </SheetContent>
        </Sheet>

        <Link href="/admin" className="flex items-center">
          <span className="text-xl font-bold text-white">
            MP<span className="text-[#FFC107]">Fitness</span>
          </span>
        </Link>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 hidden items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-4 lg:flex">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
            <Input
              type="text"
              placeholder="Buscar..."
              className="border-[#E0E0E0] bg-white pl-10 text-[#212121] placeholder-gray-500"
            />
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-[#FFC107]"
            >
              Ver loja
            </Link>
          </div>
        </header>

        <main className="p-4 text-[#212121] lg:p-6">{children}</main>
      </div>
    </div>
  );
}
