"use client";

import { useAuth } from "@/contexts/auth-context";
import { useAdminDashboardData } from "@/hooks/useAdminDashboardData";
import { DashboardKpis } from "@/components/admin/dashboard/kpi-card";
import { MostViewedProducts } from "@/components/admin/dashboard/most-viewed-products";
import { CheckoutAbandonment } from "@/components/admin/dashboard/checkout-abandonment";
import { CustomerRecurrence } from "@/components/admin/dashboard/customer-recurrence";
import { StockoutSection } from "@/components/admin/dashboard/StockoutSection";
import { Eye, ShoppingCart, Repeat, Wallet } from "lucide-react";

export default function AdminDashboard() {
  const { token, isAuthenticated } = useAuth();
  const { produtos, abandono, recorrencia, orders, rupturas, loading } =
    useAdminDashboardData(token ?? "", isAuthenticated);

  if (!token || !isAuthenticated) return null;

  return (
    <div className="min-h-screen w-full bg-[#f8fafc]">
      <main className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-10">
        {/* 1. HEADER PROFISSIONAL */}
        <header className="flex flex-col gap-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Dashboard Comercial
            </h1>
            <p className="text-slate-500 font-medium">
              Análise de conversão e comportamento de compra.
            </p>
          </div>
        </header>

        {/* 2. KPIs (Grid de 4 colunas com bom espaçamento) */}
        <section aria-label="KPIs">
          <DashboardKpis
            kpis={[
              {
                title: "Produtos mais vistos",
                value: String(produtos?.length ?? 0),
                change: 12.4,
                trend: "up",
                icon: Eye,
              },
              {
                title: "Abandono checkout",
                value: String(abandono?.length ?? 0),
                change: -5.2,
                trend: "down",
                icon: ShoppingCart,
              },
              {
                title: "Reservas expiradas",
                value: String(
                  orders?.filter((o) => String(o.status) === "RESERVA_EXPIRADA")
                    .length ?? 0,
                ),
                change: 0,
                trend: "down",
                icon: Wallet,
              },
              {
                title: "Recorrência",
                value: `${recorrencia?.taxaRecorrencia ?? 0}%`,
                change: 3.1,
                trend: "up",
                icon: Repeat,
              },
            ]}
          />
        </section>

        {/* 3. GRID PRINCIPAL (Ajustado para Usabilidade) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* TABELA DE ABANDONO: Ocupa 2 colunas para evitar texto encavalado */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-1">
              {" "}
              {/* Padding interno para não encostar na borda do card */}
              <CheckoutAbandonment data={abandono} isLoading={loading} />
            </div>
          </div>

          {/* RECORRÊNCIA: Ocupa 1 coluna (perfeito para o layout vertical de clientes) */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <CustomerRecurrence data={recorrencia} isLoading={loading} />
          </div>

          {/* PRODUTOS MAIS VISTOS: Ocupa largura total na linha de baixo ou se ajusta no grid */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-200">
            <MostViewedProducts data={produtos} isLoading={loading} />
          </div>
        </section>

        {/* 4. SEÇÃO DE ESTOQUE (Full Width) */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-2">
            <StockoutSection
              products={rupturas.map((r) => ({
                name: r.produtoNome,
                stock: 0,
                diasSemEstoque: r.diasSemEstoque,
              }))}
              isLoading={loading}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
