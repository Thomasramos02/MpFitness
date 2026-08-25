"use client";

import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

type Props = {
  kpis: {
    title: string;
    value: string;
    change: number;
    trend: "up" | "down";
    icon: any;
  }[];
};

export function DashboardKpis({ kpis }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.title} className="border-amber-200 bg-white shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-black/60">
                  {kpi.title}
                </p>

                <p className="mt-1 text-2xl font-bold text-black">
                  {kpi.value}
                </p>

                {kpi.change !== 0 && (
                  <div className="mt-1 flex items-center gap-1 text-[10px] font-bold">
                    {kpi.trend === "up" ? (
                      <TrendingUp className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600" />
                    )}

                    <span
                      className={
                        kpi.trend === "up" ? "text-emerald-600" : "text-red-600"
                      }
                    >
                      {Math.abs(kpi.change).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>

              <kpi.icon className="h-6 w-6 text-amber-700 opacity-25" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
