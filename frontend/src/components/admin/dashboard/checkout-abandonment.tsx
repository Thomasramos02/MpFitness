"use client";

import { useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { ShoppingCart, Table, BarChart3, LineChart as LineChartIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckoutAbandonoEtapaDTO } from "@/services/admin-metrics-service";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface CheckoutAbandonmentProps {
  data: CheckoutAbandonoEtapaDTO[] | null;
  isLoading: boolean;
  error?: string | null;
}

export function CheckoutAbandonment({
  data,
  isLoading,
  error,
}: CheckoutAbandonmentProps) {
  const [view, setView] = useState<"bar" | "line" | "table">("bar");
  const baseCard = "!bg-white !border !border-amber-200 shadow-sm";
  const titleStyle = "text-black flex items-center gap-2 font-bold";

  const chartData = {
    labels: data?.map((d) => d.etapa) || [],
    datasets: [
      {
        label: "Entradas",
        data: data?.map((d) => d.entradas) || [],
        backgroundColor: "rgba(251, 191, 36, 0.5)",
      },
      {
        label: "Conclusões",
        data: data?.map((d) => d.conclusoes) || [],
        backgroundColor: "rgba(34, 197, 94, 0.5)",
      },
      {
        label: "Abandonos",
        data: data?.map((d) => d.abandonos) || [],
        backgroundColor: "rgba(239, 68, 68, 0.5)",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" as const },
      title: { display: false },
    },
  };

  if (isLoading) return <div>Carregando...</div>;
  if (error || !data) return <div>{error || "Sem dados"}</div>;

  return (
    <Card className={`${baseCard}`}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className={titleStyle}>
          <ShoppingCart className="h-5 w-5 text-amber-700" />
          Abandono de checkout
        </CardTitle>
        <div className="flex gap-2">
          <button onClick={() => setView("bar")} className="p-2 bg-amber-100 rounded"><BarChart3 className="h-4 w-4"/></button>
          <button onClick={() => setView("line")} className="p-2 bg-amber-100 rounded"><LineChartIcon className="h-4 w-4"/></button>
          <button onClick={() => setView("table")} className="p-2 bg-amber-100 rounded"><Table className="h-4 w-4"/></button>
        </div>
      </CardHeader>
      <CardContent className="!p-4">
        {view === "bar" && <Bar options={options} data={chartData} />}
        {view === "line" && <Line options={options} data={chartData} />}
        {view === "table" && (
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-black/70 uppercase text-[10px]">
                        <tr className="border-b border-amber-200">
                            <th className="p-2">Etapa</th>
                            <th className="p-2">Entradas</th>
                            <th className="p-2">Conclusões</th>
                            <th className="p-2">Abandonos</th>
                            <th className="p-2">Taxa</th>
                        </tr>
                    </thead>
                    <tbody className="text-black">
                        {data.map(etapa => (
                            <tr key={etapa.etapa} className="border-b border-amber-100 hover:bg-amber-50">
                                <td className="p-2 font-bold">{etapa.etapa}</td>
                                <td className="p-2">{etapa.entradas}</td>
                                <td className="p-2">{etapa.conclusoes}</td>
                                <td className="p-2 text-red-600 font-bold">{etapa.abandonos}</td>
                                <td className="p-2 font-bold">{etapa.taxaAbandono.toFixed(1)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
