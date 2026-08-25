"use client";

import { useState, useEffect } from "react";
import {
  Package,
  Search,
  Eye,
  CheckCircle,
  Clock,
  Truck,
  AlertCircle,
  PencilLine,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { OrderForm } from "@/components/admin/orders/orders-form";
import { Button } from "@/components/ui/button";
import {
  fetchAllOrders,
  fetchOrderDetails,
  PedidoDTO,
} from "@/services/admin-orders-service";

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const { toastError } = useSonnerToast();
  const [orders, setOrders] = useState<PedidoDTO[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<PedidoDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<PedidoDTO | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"view" | "edit">("view");

  const loadOrders = async () => {
    if (!token) {
      setError("Não autenticado");
      toastError("Erro", "Sessão expirada. Faça login novamente.");
      setLoading(false);
      return;
    }

    try {
      const data = await fetchAllOrders(token);
      setOrders(data);
      setFilteredOrders(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao carregar pedidos";
      setError(message);
      toastError("Erro ao carregar pedidos", message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, [token]);

  useEffect(() => {
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter((order) =>
        order.id.toString().includes(searchTerm),
      );
    }

    if (selectedStatus && selectedStatus !== "todos") {
      filtered = filtered.filter((order) => order.status === selectedStatus);
    }

    setFilteredOrders(filtered);
  }, [searchTerm, selectedStatus, orders]);

  const openOrderModal = async (order: PedidoDTO, mode: "view" | "edit") => {
    if (!token) return;
    try {
      const fullOrder = await fetchOrderDetails(order.id, token);
      setSelectedOrder(fullOrder);
      setModalMode(mode);
      setModalOpen(true);
    } catch (err) {
      console.error("Erro ao carregar pedido:", err);
      toastError(
        "Erro ao carregar pedido",
        err instanceof Error ? err.message : "Não foi possível abrir o pedido",
      );
    }
  };

  const handleViewOrder = async (order: PedidoDTO) => {
    await openOrderModal(order, "view");
  };

  const handleEditOrder = async (order: PedidoDTO) => {
    await openOrderModal(order, "edit");
  };

  const formatDate = (value?: string) => {
    if (!value) return "-";

    return new Intl.DateTimeFormat("pt-BR").format(new Date(value));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PRE_PEDIDO":
        return <Clock className="h-4 w-4 text-black" />;
      case "RESERVA_EXPIRADA":
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
      case "AGUARDANDO_PAGAMENTO":
        return <Clock className="h-4 w-4 text-black" />;
      case "PAGO":
      case "EM_SEPARACAO":
      case "ENVIADO":
      case "ENTREGUE":
        return <CheckCircle className="h-4 w-4 text-amber-800" />;
      case "CANCELADO":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Package className="h-4 w-4 text-amber-800" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PRE_PEDIDO: "Pré-pedido (Reserva)",
      RESERVA_EXPIRADA: "Reserva Expirada",
      AGUARDANDO_PAGAMENTO: "Aguardando Pagamento",
      PAGO: "Pago",
      EM_SEPARACAO: "Em Separação",
      ENVIADO: "Enviado",
      ENTREGUE: "Entregue",
      CANCELADO: "Cancelado",
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PAGO":
      case "EM_SEPARACAO":
      case "ENVIADO":
      case "ENTREGUE":
        return "bg-amber-100 border-amber-200 text-amber-800";
      case "PRE_PEDIDO":
        return "bg-amber-50 border-amber-200 text-black animate-pulse";
      case "CANCELADO":
        return "bg-red-50 border-red-200 text-red-700";
      case "RESERVA_EXPIRADA":
        return "bg-gray-50 border-gray-200 text-gray-400 line-through";
      default:
        return "bg-amber-50 border-amber-100 text-black";
    }
  };

  return (
    <div className="space-y-6 text-black">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-black">Pedidos</h1>
            <p className="mt-1 text-black/70">
              Gerencie e acompanhe todos os pedidos da loja
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Total
                </p>
                <p className="text-2xl font-bold text-black">{orders.length}</p>
              </div>
              <Package className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Pré-pedidos
                </p>
                <p className="text-2xl font-bold text-black">
                  {
                    orders.filter((o) => String(o.status) === "PRE_PEDIDO")
                      .length
                  }
                </p>
              </div>
              <Clock className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Pagos
                </p>
                <p className="text-2xl font-bold text-black">
                  {orders.filter((o) => String(o.status) === "PAGO").length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Pendentes
                </p>
                <p className="text-2xl font-bold text-black">
                  {
                    orders.filter(
                      (o) => String(o.status) === "AGUARDANDO_PAGAMENTO",
                    ).length
                  }
                </p>
              </div>
              <Clock className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-black/60">
                  Entregues
                </p>
                <p className="text-2xl font-bold text-black">
                  {orders.filter((o) => String(o.status) === "ENTREGUE").length}
                </p>
              </div>
              <Truck className="h-8 w-8 text-amber-700 opacity-25" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-black/30" />
          <input
            type="text"
            placeholder="Buscar por ID do pedido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-amber-200 bg-white py-2 pl-10 pr-4 text-sm text-black focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-300"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <select
            value={selectedStatus || "todos"}
            onChange={(e) =>
              setSelectedStatus(
                e.target.value === "todos" ? null : e.target.value,
              )
            }
            className="rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm text-black focus:border-amber-400 focus:outline-none"
          >
            <option value="todos">Todos os Status</option>
            <option value="PRE_PEDIDO">Pré-pedido (Reserva)</option>
            <option value="AGUARDANDO_PAGAMENTO">Aguardando Pagamento</option>
            <option value="PAGO">Pago</option>
            <option value="EM_SEPARACAO">Em Separação</option>
            <option value="ENVIADO">Enviado</option>
            <option value="ENTREGUE">Entregue</option>
            <option value="CANCELADO">Cancelado</option>
            <option value="RESERVA_EXPIRADA">Reserva Expirada</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="rounded-lg border border-amber-200 bg-white p-8 text-center">
          <p className="text-black/60">Carregando pedidos...</p>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-black">
          {error}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-lg border border-amber-200 bg-white p-8 text-center">
          <Package className="mx-auto h-12 w-12 text-amber-700 opacity-30" />
          <p className="mt-2 text-black/60">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-amber-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-amber-200 bg-amber-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
                    Rastreio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
                    Entrega Prevista
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-black uppercase tracking-wider">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-amber-50/60 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-black">
                      #{order.id}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusColor(
                          order.status,
                        )}`}
                      >
                        {getStatusIcon(order.status)}
                        {getStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-black">
                      R$ {Number(order.valorTotal).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-black/80">
                      {new Intl.DateTimeFormat("pt-BR").format(
                        new Date(order.dataCompra),
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-black/80">
                      {order.codigoRastreamento || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-black/80">
                      {formatDate(order.dataEntregaPrevista)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleViewOrder(order)}
                          className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-black font-semibold text-xs py-1 h-8"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Ver
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleEditOrder(order)}
                          className="inline-flex items-center gap-2 border-amber-200 text-black hover:bg-amber-50 text-xs py-1 h-8"
                        >
                          <PencilLine className="h-3.5 w-3.5" />
                          Editar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {selectedOrder && (
        <OrderForm
          open={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
          mode={modalMode}
          token={token || ""}
          onOrderUpdated={loadOrders}
          showEditAction={false}
        />
      )}
    </div>
  );
}
