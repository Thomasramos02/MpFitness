"use client";

import { useEffect, useState } from "react";
import { Eye, AlertCircle, ChevronDown } from "lucide-react";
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
import {
  fetchAllOrders,
  updateOrderStatus,
  PedidoDTO,
  StatusPedido,
} from "@/services/admin-orders-service";
import { useAuth } from "@/contexts/auth-context";

interface AdminOrdersListProps {
  onViewDetails?: (order: PedidoDTO) => void;
}

const statusLabels: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: "Aguardando Pagamento",
  PAGO: "Pago",
  EM_SEPARACAO: "Em Separação",
  ENVIADO: "Enviado",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

const statusColors: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: "bg-yellow-500/20 text-yellow-400",
  PAGO: "bg-blue-500/20 text-blue-400",
  EM_SEPARACAO: "bg-purple-500/20 text-purple-400",
  ENVIADO: "bg-orange-500/20 text-orange-400",
  ENTREGUE: "bg-green-500/20 text-green-400",
  CANCELADO: "bg-red-500/20 text-red-400",
};

export function AdminOrdersList({ onViewDetails }: AdminOrdersListProps) {
  const { token } = useAuth();
  const [orders, setOrders] = useState<PedidoDTO[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<PedidoDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Load orders
  useEffect(() => {
    if (!token) return;

    const loadOrders = async () => {
      try {
        setIsLoading(true);
        const dados = await fetchAllOrders(token);
        setOrders(dados);
        setFilteredOrders(dados);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro ao carregar pedidos",
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [token]);

  // Filter orders
  useEffect(() => {
    let filtered = orders;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.id.toString().includes(query) ||
          o.cliente?.nome.toLowerCase().includes(query) ||
          o.cliente?.email.toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((o) => o.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [orders, searchQuery, statusFilter]);

  const handleStatusChange = async (
    orderId: number,
    newStatus: StatusPedido,
  ) => {
    if (!token) return;

    try {
      const updated = await updateOrderStatus(orderId, newStatus, token);
      setOrders(orders.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao atualizar status");
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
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
      <Card className="bg-[#111111] border-gray-800">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 text-red-400">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="bg-[#111111] border-gray-800">
        <CardContent className="p-6">
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-800 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Buscar pedido (ID, cliente, email)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-[#1a1a1a] border-gray-800 text-white"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="bg-[#1a1a1a] border-gray-800 text-white w-full sm:w-64">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-[#1a1a1a] border-gray-800">
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(statusLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-[#111111] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">
            {filteredOrders.length} Pedido(s)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg border border-gray-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-white">#{order.id}</p>
                      <span
                        className={`px-3 py-1 rounded text-xs font-medium ${
                          statusColors[order.status]
                        }`}
                      >
                        {statusLabels[order.status]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      {order.cliente?.nome || "Cliente desconhecido"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">
                      {formatPrice(order.valorTotal)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(order.dataCompra)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setExpandedId(expandedId === order.id ? null : order.id)
                    }
                    className="border-gray-700 ml-3"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        expandedId === order.id ? "rotate-180" : ""
                      }`}
                    />
                  </Button>
                </div>

                {expandedId === order.id && (
                  <div className="space-y-3 pt-3 border-t border-gray-800">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Forma de Entrega
                        </p>
                        <p className="text-sm text-white">
                          {order.formaEntrega === "RETIRADA"
                            ? "Retirada"
                            : "Entrega"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Produtos</p>
                        <p className="text-sm text-white">
                          {order.produtos.length} item(ns)
                        </p>
                      </div>
                    </div>

                    {order.codigoRastreamento && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Código de Rastreamento
                        </p>
                        <p className="text-sm text-white">
                          {order.codigoRastreamento}
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <p className="text-xs text-gray-500 mb-2">
                        Atualizar Status
                      </p>
                      <Select
                        value={order.status}
                        onValueChange={(newStatus) =>
                          handleStatusChange(
                            order.id,
                            newStatus as StatusPedido,
                          )
                        }
                      >
                        <SelectTrigger className="bg-[#1a1a1a] border-gray-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1a1a1a] border-gray-800">
                          {Object.entries(statusLabels).map(([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => onViewDetails?.(order)}
                        className="bg-[#FFC107] text-black hover:bg-[#FFD633] gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        Detalhes
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              Nenhum pedido encontrado
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
