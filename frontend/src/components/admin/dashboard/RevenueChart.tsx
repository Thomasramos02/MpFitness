"use-client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PedidoDTO } from "@/services/admin-orders-service";
import { Bar } from "react-chartjs-2";

type Props = {
  orders: PedidoDTO[];
  isLoading?: boolean;
};

export function RevenueChart({ orders, isLoading }: Props) {
  if (isLoading) {
    return (
      <Card className="bg-[#111111] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Receita por Período</CardTitle>
        </CardHeader>

        <CardContent className="flex h-64 items-center justify-center text-gray-400">
          Carregando dados...
        </CardContent>
      </Card>
    );
  }
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
  const revenueByMonth = months.map((_, index) =>
    orders
      .filter((o) => new Date(o.dataCompra).getMonth() === index)
      .reduce((sum, o) => sum + Number(o.valorTotal), 0),
  );
  return (
    <Card className="bg-[#111111] border-gray-800">
      <CardHeader>
        <CardTitle className="text-white">Receita por Período</CardTitle>
      </CardHeader>

      <CardContent className="pt-0">
        <Bar
          data={{
            labels: months,
            datasets: [
              {
                label: "Receita (R$)",
                data: revenueByMonth,
                backgroundColor: "#FFC107",
                borderColor: "#FFC107",
                borderWidth: 2,
              },
            ],
          }}
          options={{
            responsive: true,
            plugins: {
              legend: {
                labels: { color: "#fff" },
              },
            },
            scales: {
              y: {
                ticks: { color: "#9ca3af" },
                grid: { color: "#374151" },
              },
              x: {
                ticks: { color: "#9ca3af" },
                grid: { color: "#374151" },
              },
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
