"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Eye, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchAllOrders, PedidoDTO } from "@/services/admin-orders-service";
import { useAuth } from "@/contexts/auth-context";
import {
  ADMIN_STATUS_COLORS,
  ADMIN_STATUS_LABELS,
  ADMIN_STATUS_FLOW,
} from "@/lib/admin-order-status";

interface AdminOrdersListProps {
  onViewDetails?: (order: PedidoDTO) => void;
  onEditOrder?: (order: PedidoDTO) => void;
}

function sortOrdersByMostRecent(orders: PedidoDTO[]) {
  return [...orders].sort((first, second) => {
    const secondDate = new Date(second.dataCompra || "").getTime();
    const firstDate = new Date(first.dataCompra || "").getTime();
    const secondSafeDate = Number.isNaN(secondDate) ? 0 : secondDate;
    const firstSafeDate = Number.isNaN(firstDate) ? 0 : firstDate;

    if (secondSafeDate !== firstSafeDate) {
      return secondSafeDate - firstSafeDate;
    }

    return second.id - first.id;
  });
}

export function AdminOrdersList({
  onViewDetails,
  onEditOrder,
}: AdminOrdersListProps) {
  const { token } = useAuth();
  const [orders, setOrders] = useState<PedidoDTO[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<PedidoDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadOrders = async () => {
    if (!token) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchAllOrders(token);
      const sorted = sortOrdersByMostRecent(data);
      setOrders(sorted);
      setFilteredOrders(sorted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar pedidos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, [token]);

  useEffect(() => {
    let filtered = [...orders];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.id.toString().includes(query) ||
          (order.cliente?.nome || "").toLowerCase().includes(query) ||
          (order.cliente?.email || "").toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [orders, searchQuery, statusFilter]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) {
      return "-";
    }

    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (error) {
    return (
      <Card className="border-amber-200 bg-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-3 text-black">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5" />
              {error}
            </div>
            <Button variant="outline" onClick={loadOrders}>
              Tentar novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="border-amber-200 bg-white">
        <CardContent className="p-6">
          <div className="space-y-3">
            {[...Array(5)].map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded bg-amber-50"
              />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Buscar pedido (ID, cliente, email)..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="border-amber-200 bg-white text-black"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full border-amber-200 bg-white text-black sm:w-64">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="border-amber-200 bg-white">
            <SelectItem value="all">Todos os status</SelectItem>
            {ADMIN_STATUS_FLOW.map((status) => (
              <SelectItem key={status} value={status}>
                {ADMIN_STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="border-amber-200 bg-white">
        <CardHeader>
          <CardTitle className="text-black">
            {filteredOrders.length} Pedido(s)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="space-y-3 rounded-lg border border-amber-200 bg-amber-50/60 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-black">#{order.id}</p>
                      <span
                        className={`rounded px-3 py-1 text-xs font-medium ${
                          ADMIN_STATUS_COLORS[order.status]
                        }`}
                      >
                        {ADMIN_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-black">
                      {order.cliente?.nome || "Cliente desconhecido"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="font-bold text-black">
                        {formatPrice(order.valorTotal)}
                      </p>
                      <p className="text-xs text-black">
                        {formatDate(order.dataCompra)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => onViewDetails?.(order)}
                        className="border-amber-200"
                        title="Visualizar detalhes"
                      >
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">Visualizar detalhes</span>
                      </Button>

                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => onEditOrder?.(order)}
                        className="border-amber-200"
                        title="Editar pedido"
                      >
                        <PencilLine className="h-4 w-4" />
                        <span className="sr-only">Editar pedido</span>
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-amber-200 pt-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="mb-1 text-xs text-black">Forma de entrega</p>
                    <p className="text-black">
                      {order.formaEntrega === "RETIRADA"
                        ? "Retirada"
                        : "Entrega"}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-black">Produtos</p>
                    <p className="text-black">
                      {order.produtos.length} item(ns)
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-black">Cliente</p>
                    <p className="truncate text-black">
                      {order.cliente?.email || "Email não informado"}
                    </p>
                  </div>
                </div>

                {order.codigoRastreamento && (
                  <div className="rounded-md bg-amber-100/60 px-3 py-2 text-xs text-black">
                    Rastreio:{" "}
                    <span className="font-medium text-black">
                      {order.codigoRastreamento}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {filteredOrders.length === 0 && (
            <div className="py-8 text-center text-black">
              Nenhum pedido encontrado
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
