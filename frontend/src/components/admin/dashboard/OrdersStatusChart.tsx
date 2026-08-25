"use-client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PedidoDTO } from "@/services/admin-orders-service";
import { Line } from "react-chartjs-2";

type Props = {
  orders: PedidoDTO[];
  isLoading?: boolean;
};

export function OrdersStatusCharts({ orders, isLoading }: Props) {
  const statusCount = {
    AGUARDANDO_PAGAMENTO: orders.filter(
      (o) => o.status === "AGUARDANDO_PAGAMENTO",
    ).length,
    PAGO: orders.filter((o) => o.status === "PAGO").length,
    EM_SEPARACAO: orders.filter((o) => o.status === "EM_SEPARACAO").length,
    ENVIADO: orders.filter((o) => o.status === "ENVIADO").length,
    ENTREGUE: orders.filter((o) => o.status === "ENTREGUE").length,
  };
  if (isLoading) {
    return (
      <Card className="bg-[#111111] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Status dos Pedidos</CardTitle>
        </CardHeader>
        <CardContent className="flex h-64 items-center justify-center text-gray-400">
          Carregando dados...
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className="bg-[#111111] border-gray-800">
      <CardHeader>
        <CardTitle className="text-white">Status dos Pedidos</CardTitle>
      </CardHeader>

      <CardContent className="pt-0">
        <Line
          data={{
            labels: [
              "Aguardando Pag.",
              "Pago",
              "Em Sep.",
              "Enviado",
              "Entregue",
            ],
            datasets: [
              {
                label: "Quantidade",
                data: [
                  statusCount.AGUARDANDO_PAGAMENTO,
                  statusCount.PAGO,
                  statusCount.EM_SEPARACAO,
                  statusCount.ENVIADO,
                  statusCount.ENTREGUE,
                ],
                borderColor: "#FFC107",
                backgroundColor: "rgba(255, 193, 7, 0.1)",
                borderWidth: 3,
                tension: 0.4,
                fill: true,
              },
            ],
          }}
          options={{
            responsive: true,
            plugins: {
              legend: {
                labels: {
                  color: "#fff",
                },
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
