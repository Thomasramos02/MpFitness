"use-client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type StockoutProducts = {
  name: string;
  stock: number;
  diasSemEstoque: number;
};
type Props = {
  products: StockoutProducts[];
  isLoading: boolean;
};

function StockSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-100" />
      ))}
    </div>
  );
}
export function StockoutSection({ products, isLoading }: Props) {
  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-slate-900">Ruptura de estoque</CardTitle>
      </CardHeader>

      <CardContent>
        {/* LOADING */}
        {isLoading && <StockSkeleton />}

        {/* EMPTY STATE */}
        {!isLoading && products.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum produto em ruptura</p>
        )}

        {/* CONTENT */}
        {!isLoading && products.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {products.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <p className="text-sm font-medium text-slate-900">
                  {item.name}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Estoque: {item.stock} un.
                </p>

                <p className="mt-1 text-xs text-amber-600">
                  Dias sem estoque: {item.diasSemEstoque}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
