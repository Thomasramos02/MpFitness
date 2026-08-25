// components/admin/orders/order-form.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapPin,
  Package,
  PencilLine,
  Save,
  Truck,
  User,
  AlignLeft,
  Ban,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ModalBase } from "@/components/ui/modal-base";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import {
  DEFAULT_PRODUCT_IMAGE,
  resolveProductImage,
} from "@/lib/product-mappers";
import {
  ADMIN_STATUS_COLORS,
  ADMIN_STATUS_FLOW,
  ADMIN_STATUS_LABELS,
} from "@/lib/admin-order-status";
import {
  addTrackingCode,
  cancelOrder,
  fetchOrderDetails,
  PedidoDTO,
  StatusPedido,
  updateDeliveryDate,
  updateOrderObservations,
  updateOrderStatus,
} from "@/services/admin-orders-service";

// ─── Helpers ──────────────────────────────────────────────
function resolveOrderImage(image?: string | null) {
  return resolveProductImage(image);
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDateTime(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAddress(address?: PedidoDTO["enderecoEntrega"] | null) {
  if (!address) return ["Endereço não informado"];
  const firstLine = [address.rua, address.numero, address.complemento]
    .filter(Boolean)
    .join(", ");
  const secondLine = [address.bairro, address.cidade, address.estado]
    .filter(Boolean)
    .join(" - ");
  const thirdLine = [address.cep, address.pais].filter(Boolean).join(" - ");
  return [firstLine || "Endereço não informado", secondLine, thirdLine].filter(
    Boolean,
  );
}

// ─── Props ────────────────────────────────────────────────
type OrderFormProps = {
  open: boolean;
  onClose: () => void;
  order: PedidoDTO;
  mode: "view" | "edit";
  token: string;
  onOrderUpdated: () => void;
  showEditAction?: boolean;
  showCancelAction?: boolean;
};

// ─── Component ───────────────────────────────────────────
export function OrderForm({
  open,
  onClose,
  order,
  mode: initialMode,
  token,
  onOrderUpdated,
  showEditAction = true,
  showCancelAction = false,
}: OrderFormProps) {
  const { toastSuccess, toastError } = useSonnerToast();
  const [mode, setMode] = useState<"view" | "edit">(initialMode);
  const isViewMode = mode === "view";
  const [selectedOrder, setSelectedOrder] = useState<PedidoDTO>(order);
  const [orderStatus, setOrderStatus] = useState<StatusPedido>(order.status);
  const [trackingCode, setTrackingCode] = useState(
    order.codigoRastreamento || "",
  );
  const [deliveryDate, setDeliveryDate] = useState(
    order.dataEntregaPrevista ? order.dataEntregaPrevista.slice(0, 10) : "",
  );
  const [observations, setObservations] = useState(order.observacoes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (order) {
      setSelectedOrder(order);
      setOrderStatus(order.status);
      setTrackingCode(order.codigoRastreamento || "");
      setDeliveryDate(
        order.dataEntregaPrevista ? order.dataEntregaPrevista.slice(0, 10) : "",
      );
      setObservations(order.observacoes || "");
      setMode(initialMode);
      setError(null);
    }
  }, [order, initialMode]);

  const syncOrder = async (orderId: number) => {
    try {
      const updated = await fetchOrderDetails(orderId, token);
      setSelectedOrder(updated);
      setOrderStatus(updated.status);
      setTrackingCode(updated.codigoRastreamento || "");
      setDeliveryDate(
        updated.dataEntregaPrevista
          ? updated.dataEntregaPrevista.slice(0, 10)
          : "",
      );
      setObservations(updated.observacoes || "");
      onOrderUpdated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao sincronizar pedido",
      );
      toastError(
        "Erro ao sincronizar",
        err instanceof Error
          ? err.message
          : "Não foi possível atualizar o pedido",
      );
    }
  };

  const itemsTotal = useMemo(() => {
    return (
      selectedOrder?.produtos?.reduce(
        (acc, item) => acc + item.valor * item.quantidade,
        0,
      ) ?? 0
    );
  }, [selectedOrder]);

  const handleSaveChanges = async () => {
    if (!selectedOrder) return;

    try {
      setIsSaving(true);
      setError(null);

      if (orderStatus !== selectedOrder.status) {
        await updateOrderStatus(selectedOrder.id, orderStatus, token);
      }

      const nextTrackingCode = trackingCode.trim();
      if (
        nextTrackingCode &&
        nextTrackingCode !== (selectedOrder.codigoRastreamento || "")
      ) {
        await addTrackingCode(selectedOrder.id, nextTrackingCode, token);
      }

      const nextDeliveryDate = deliveryDate.trim();
      const currentDeliveryDate = selectedOrder.dataEntregaPrevista
        ? selectedOrder.dataEntregaPrevista.slice(0, 10)
        : "";
      if (nextDeliveryDate && nextDeliveryDate !== currentDeliveryDate) {
        await updateDeliveryDate(selectedOrder.id, nextDeliveryDate, token);
      }

      const nextObservations = observations.trim();
      if (nextObservations !== (selectedOrder.observacoes || "")) {
        await updateOrderObservations(
          selectedOrder.id,
          nextObservations,
          token,
        );
      }

      await syncOrder(selectedOrder.id);
      setMode("view");
      toastSuccess("Pedido atualizado", "Alterações salvas com sucesso");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao salvar alterações",
      );
      toastError(
        "Erro ao salvar",
        err instanceof Error
          ? err.message
          : "Não foi possível salvar alterações",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    try {
      setIsSaving(true);
      setError(null);
      await cancelOrder(selectedOrder.id, token);
      await syncOrder(selectedOrder.id);
      toastSuccess("Pedido cancelado", "Cancelamento realizado com sucesso");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao cancelar pedido");
      toastError(
        "Erro ao cancelar",
        err instanceof Error
          ? err.message
          : "Não foi possível cancelar o pedido",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (isSaving) return;
    setError(null);
    onClose();
  };

  if (!selectedOrder) return null;

  // ─── Footer ─────────────────────────────────────────────
  const footerContent = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-3">
      <div className="flex justify-start">
        {mode === "view" &&
          showCancelAction &&
          selectedOrder.status !== "CANCELADO" && (
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              onClick={handleCancelOrder}
              disabled={isSaving}
            >
              <Ban className="mr-2 h-4 w-4" />
              Cancelar Pedido
            </Button>
          )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        {mode === "edit" ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => {
                setMode("view");
                setError(null);
                setOrderStatus(selectedOrder.status);
                setTrackingCode(selectedOrder.codigoRastreamento || "");
                setDeliveryDate(
                  selectedOrder.dataEntregaPrevista
                    ? selectedOrder.dataEntregaPrevista.slice(0, 10)
                    : "",
                );
                setObservations(selectedOrder.observacoes || "");
              }}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={isSaving}
              onClick={handleSaveChanges}
              className="w-full sm:w-auto bg-[#2196F3] text-white hover:bg-blue-600"
            >
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="w-full sm:w-auto"
            >
              Fechar
            </Button>
            {showEditAction && (
              <Button
                type="button"
                className="w-full sm:w-auto bg-[#2196F3] text-white hover:bg-blue-600"
                onClick={() => setMode("edit")}
              >
                <PencilLine className="mr-2 h-4 w-4" />
                Editar Pedido
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );

  // ─── Render ────────────────────────────────────────────
  return (
    <ModalBase
      open={open}
      onClose={handleClose}
      maxWidth="sm:max-w-6xl"
      title={
        <div className="flex flex-wrap items-center gap-3 pr-8">
          <span className="flex items-center gap-2 text-lg font-semibold text-[#212121]">
            <Package className="h-5 w-5 text-emerald-600" />
            Detalhes do Pedido #{selectedOrder.id}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              ADMIN_STATUS_COLORS[
                selectedOrder.status as keyof typeof ADMIN_STATUS_COLORS
              ]
            }`}
          >
            {
              ADMIN_STATUS_LABELS[
                selectedOrder.status as keyof typeof ADMIN_STATUS_LABELS
              ]
            }
          </span>
        </div>
      }
      footer={footerContent}
      preventClose={isSaving}
    >
      <div className="relative space-y-5 px-6 pb-6">
        {isSaving && (
          <div className="absolute inset-0 z-50 flex items-center justify-center rounded-lg bg-white/60 backdrop-blur-sm">
            <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-4 shadow-xl ring-1 ring-black/5">
              <svg
                className="h-5 w-5 animate-spin text-[#2196F3]"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span className="text-sm font-medium text-gray-700">
                Sincronizando dados...
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            <span className="font-semibold">Erro:</span>
            {error}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="space-y-6 min-w-0">
            <Card className="border-gray-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 pb-3 border-b border-gray-100">
                <CardTitle className="flex items-center gap-2 text-base text-gray-700 font-bold">
                  <Package className="h-4 w-4 text-emerald-600" />
                  Itens do Pedido ({selectedOrder.produtos?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {selectedOrder.produtos?.length ? (
                  <div className="max-h-80 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                    {selectedOrder.produtos.map((item, index) => (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex gap-4 rounded-xl border border-gray-100 p-3 transition-all hover:bg-gray-50 hover:shadow-sm"
                      >
                        {/* Imagem do Produto */}
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                          <img
                            src={resolveOrderImage(item.img)}
                            alt={item.nome}
                            className="h-full w-full object-cover transition-transform hover:scale-110"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
                            }}
                          />
                        </div>

                        {/* Detalhes do Produto */}
                        <div className="flex flex-1 flex-col justify-center min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-gray-900 line-clamp-2 leading-snug">
                                {item.nome}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-bold text-yellow-700 border border-yellow-100">
                                  Qtd: {item.quantidade}x
                                </span>
                                {item.tamanho && (
                                  <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                                    Tam: {item.tamanho}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="text-sm font-bold text-emerald-600">
                                {formatPrice(item.valor * item.quantidade)}
                              </p>
                              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                                {formatPrice(item.valor)} / un
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center">
                    <Package className="h-8 w-8 text-gray-300 mb-2" />
                    <p className="text-sm font-medium text-gray-500">
                      Este pedido não possui itens vinculados.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 pb-3 border-b border-gray-100">
                <CardTitle className="flex items-center gap-2 text-base text-gray-700">
                  <AlignLeft className="h-4 w-4 text-emerald-600" />
                  Observações Internas
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {isViewMode ? (
                  <p className="min-h-24 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
                    {selectedOrder.observacoes || (
                      <span className="italic text-gray-400">
                        Nenhuma observação registrada.
                      </span>
                    )}
                  </p>
                ) : (
                  <Textarea
                    id="observations"
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    rows={4}
                    className="focus-visible:ring-[#2196F3] min-w-0 w-full"
                    placeholder="Adicione anotações internas sobre este pedido..."
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 min-w-0">
            <Card
              className={`overflow-hidden border-gray-200 shadow-sm transition-colors ${isViewMode ? "" : "border-[#2196F3]/40 ring-2 ring-[#2196F3]/20"}`}
            >
              <CardHeader
                className={`${isViewMode ? "bg-gray-50/50" : "bg-blue-50/50"} border-b border-gray-100 pb-3`}
              >
                <CardTitle className="flex items-center justify-between text-base text-gray-700">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-emerald-600" />
                    Status e Acompanhamento
                  </div>
                  {!isViewMode && (
                    <PencilLine className="h-4 w-4 text-[#2196F3]" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 text-sm">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Status do pedido
                    </Label>
                    {isViewMode ? (
                      <p className="font-medium text-[#212121]">
                        {
                          ADMIN_STATUS_LABELS[
                            selectedOrder.status as keyof typeof ADMIN_STATUS_LABELS
                          ]
                        }
                      </p>
                    ) : (
                      <Select
                        value={orderStatus}
                        onValueChange={(value: StatusPedido) =>
                          setOrderStatus(value)
                        }
                      >
                        <SelectTrigger className="focus:ring-[#2196F3] w-full">
                          <SelectValue placeholder="Selecione o status" />
                        </SelectTrigger>
                        <SelectContent>
                          {ADMIN_STATUS_FLOW.map((status) => (
                            <SelectItem key={status} value={status}>
                              {ADMIN_STATUS_LABELS[status]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Forma de entrega
                    </Label>
                    <p className="font-medium text-[#212121]">
                      {selectedOrder.formaEntrega === "RETIRADA"
                        ? "Retirada na loja"
                        : "Entrega em endereço"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Previsão de entrega
                    </Label>
                    {isViewMode ? (
                      <p className="font-medium text-[#212121]">
                        {formatDateTime(selectedOrder.dataEntregaPrevista)}
                      </p>
                    ) : (
                      <Input
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="focus-visible:ring-[#2196F3] w-full"
                      />
                    )}
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Código de rastreio
                    </Label>
                    {isViewMode ? (
                      <p className="break-all font-medium text-[#212121]">
                        {selectedOrder.codigoRastreamento || (
                          <span className="text-gray-400">Não informado</span>
                        )}
                      </p>
                    ) : (
                      <Input
                        value={trackingCode}
                        onChange={(e) => setTrackingCode(e.target.value)}
                        placeholder="Ex: BR123456789"
                        className="focus-visible:ring-[#2196F3] w-full"
                      />
                    )}
                  </div>
                </div>

                {isViewMode && (
                  <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500 sm:grid-cols-2">
                    <span>
                      Compra: {formatDateTime(selectedOrder.dataCompra)}
                    </span>
                    <span>
                      Modificado:{" "}
                      {formatDateTime(selectedOrder.dataAtualizacao)}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm overflow-hidden">
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between gap-4 text-sm text-gray-500">
                  <span className="truncate">
                    Subtotal ({selectedOrder.produtos?.length || 0} itens)
                  </span>
                  <span className="shrink-0">
                    {formatPrice(selectedOrder.valorProdutos ?? itemsTotal)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-sm text-gray-500">
                  <span className="truncate">
                    Frete (
                    {selectedOrder.formaEntrega === "RETIRADA"
                      ? "Retirada"
                      : "Entrega"}
                    )
                  </span>
                  <span className="shrink-0">
                    {formatPrice(selectedOrder.valorFrete ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-base font-semibold text-[#212121] pt-3 border-t border-gray-100 mt-3">
                  <span>Total</span>
                  <span className="shrink-0">
                    {formatPrice(selectedOrder.valorTotal ?? 0)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 pb-3 border-b border-gray-100">
                <CardTitle className="flex items-center gap-2 text-base text-gray-700">
                  <User className="h-4 w-4 text-emerald-600" />
                  Cliente e Endereço
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-5 text-sm">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1 sm:col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Nome
                    </p>
                    <p className="break-words font-medium text-[#212121]">
                      {selectedOrder.cliente?.nome ||
                        "Cliente não identificado"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Email
                    </p>
                    <p className="break-words text-gray-600">
                      {selectedOrder.cliente?.email || "Não informado"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Telefone
                    </p>
                    <p className="break-words text-gray-600">
                      {selectedOrder.cliente?.telefone || "Não informado"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <MapPin className="h-3 w-3" />
                    Destino da Entrega
                  </div>
                  <div className="min-w-0 space-y-1 rounded-lg border border-gray-100 bg-gray-50/50 p-3">
                    {formatAddress(selectedOrder.enderecoEntrega).map(
                      (line, i) => (
                        <p key={i} className="text-[#212121] break-words">
                          {line}
                        </p>
                      ),
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}
