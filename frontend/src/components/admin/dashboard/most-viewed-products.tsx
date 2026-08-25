"use client";

import { useState } from "react";
import { Eye, TrendingUp, Table, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProdutoMaisVistoDTO } from "@/services/admin-metrics-service";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface MostViewedProductsProps {
  data: ProdutoMaisVistoDTO[] | null;
  isLoading: boolean;
  error?: string | null;
}

export function MostViewedProducts({
  data,
  isLoading,
  error,
}: MostViewedProductsProps) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const baseCard = "!bg-white !border !border-amber-200 shadow-sm";
  const titleStyle = "text-black flex items-center gap-2 font-bold";

  if (isLoading) return <Card className={baseCard}><CardContent className="p-4">Carregando...</CardContent></Card>;
  if (error || !data) return <Card className={baseCard}><CardContent className="p-4">{error || "Sem dados"}</CardContent></Card>;

  const chartData = {
    labels: data.map(d => d.nome),
    datasets: [{
      label: "Visualizações",
      data: data.map(d => d.visualizacoes),
      backgroundColor: "#fbbf24",
    }],
  };

  return (
    <Card className={baseCard}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className={titleStyle}>
          <Eye className="h-5 w-5 text-amber-700" />
          Produtos mais vistos
        </CardTitle>
        <div className="flex gap-2">
            <button onClick={() => setView("chart")} className="p-2 bg-amber-100 rounded"><BarChart3 className="h-4 w-4"/></button>
            <button onClick={() => setView("table")} className="p-2 bg-amber-100 rounded"><Table className="h-4 w-4"/></button>
        </div>
      </CardHeader>
      <CardContent className="!p-4">
        {view === "chart" ? (
            <Bar data={chartData} options={{ indexAxis: 'y' as const, responsive: true }} />
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-black/70 uppercase text-[10px]">
                        <tr className="border-b border-amber-200">
                            <th className="p-2">Produto</th>
                            <th className="p-2 text-right">Visualizações</th>
                        </tr>
                    </thead>
                    <tbody className="text-black">
                        {data.map(p => (
                            <tr key={p.id} className="border-b border-amber-100 hover:bg-amber-50">
                                <td className="p-2 font-bold">{p.nome}</td>
                                <td className="p-2 text-right">{p.visualizacoes.toLocaleString()}</td>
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
