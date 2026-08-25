"use client";

import { useState } from "react";
import { Repeat, TrendingUp, Table, PieChart as PieChartIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RecorrenciaDetalhadaDTO } from "@/services/admin-metrics-service";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CustomerRecurrenceProps {
  data: RecorrenciaDetalhadaDTO | null;
  isLoading: boolean;
  error?: string | null;
}

const baseCard = "!bg-white !border !border-amber-200 shadow-sm";
const titleStyle = "text-black flex items-center gap-2 font-bold";

export function CustomerRecurrence({
  data,
  isLoading,
  error,
}: CustomerRecurrenceProps) {
  const [view, setView] = useState<"chart" | "table">("chart");

  if (isLoading) return <Card className={baseCard}><CardContent className="p-4">Carregando...</CardContent></Card>;
  if (error || !data) return <Card className={baseCard}><CardContent className="p-4">{error || "Sem dados"}</CardContent></Card>;

  const chartData = {
    labels: ["Recorrentes", "Não Recorrentes"],
    datasets: [{
      data: [data.totalClientesRecorrentes, data.totalClientesComPedidos - data.totalClientesRecorrentes],
      backgroundColor: ["#fbbf24", "#e2e8f0"],
    }],
  };

  return (
    <Card className={baseCard}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className={titleStyle}>
          <Repeat className="h-5 w-5 text-amber-700" />
          Recorrência
        </CardTitle>
        <div className="flex gap-2">
            <button onClick={() => setView("chart")} className="p-2 bg-amber-100 rounded"><PieChartIcon className="h-4 w-4"/></button>
            <button onClick={() => setView("table")} className="p-2 bg-amber-100 rounded"><Table className="h-4 w-4"/></button>
        </div>
      </CardHeader>

      <CardContent className="!p-4">
        {view === "chart" ? (
            <div className="flex flex-col items-center">
                <Doughnut data={chartData} />
                <p className="text-3xl font-bold mt-4">{data.taxaRecorrencia.toFixed(1)}%</p>
                <p className="text-sm text-gray-500">Taxa de recorrência</p>
            </div>
        ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto text-sm">
              {data.clientesRecorrentes.slice(0, 5).map((cliente) => (
                <div key={cliente.clienteId} className="flex justify-between p-2 bg-amber-50 rounded">
                  <span>{cliente.nomeCliente}</span>
                  <span className="font-bold">{cliente.totalPedidos} peds</span>
                </div>
              ))}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
