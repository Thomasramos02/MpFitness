"use client";

import { useState, useEffect } from "react";
import {
  AlertCircle,
  Package,
  MapPin,
  Truck,
  DollarSign,
  FileText,
  X,
} from "lucide-react";
import { ModalBase } from "@/components/ui/modal-base";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_PRODUCT_IMAGE,
  resolveProductImage,
} from "@/lib/product-mappers";
import type { PedidoDTO } from "@/services/admin-orders-service";

export interface EnderecoDTO {
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface PedidoItemDTO {
  id: number;
  nomeProduto: string;
  imgProduto?: string;
  tamanhoProduto?: string;
  quantidade: number;
  valorUnitario: number;
  valorOriginalUnitario?: number;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; canCancel: boolean }
> = {
  AGUARDANDO_PAGAMENTO: {
    label: "Aguardando Pagamento",
    color: "bg-gray-100 border-gray-300 text-gray-800",
    canCancel: true,
  },
  PAGO: {
    label: "Pago",
    color: "bg-gray-100 border-gray-300 text-gray-800",
    canCancel: false,
  },
  EM_SEPARACAO: {
    label: "Em Separação",
    color: "bg-gray-100 border-gray-300 text-gray-800",
    canCancel: false,
  },
  ENVIADO: {
    label: "Enviado",
    color: "bg-gray-100 border-gray-300 text-gray-800",
    canCancel: false,
  },
  ENTREGUE: {
    label: "Entregue",
    color: "bg-gray-100 border-gray-300 text-gray-800",
    canCancel: false,
  },
  CANCELADO: {
    label: "Cancelado",
    color: "bg-gray-100 border-gray-300 text-gray-800",
    canCancel: false,
  },
};

type Props = {
  open: boolean;
  onClose: () => void;
  order: PedidoDTO | null;
  onSave?: (observation: string) => Promise<void>;
  onCancel?: () => Promise<void>;
};

export function OrderDetailsModal({
  open,
  onClose,
  order,
  onSave,
  onCancel,
}: Props) {
  const [isEditingObservations, setIsEditingObservations] = useState(false);
  const [observations, setObservations] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && order) {
      setObservations(order.observacoes || "");
      setIsEditingObservations(false);
    }
  }, [open, order]);

  if (!order) return null;

  const statusConfig = STATUS_CONFIG[order.status] || {
    label: order.status,
    color: "bg-gray-100 text-gray-800",
    canCancel: false,
  };

  const handleSaveObservations = async () => {
    if (!onSave) return;

    try {
      setLoading(true);
      await onSave(observations);
      setIsEditingObservations(false);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (
      !onCancel ||
      !window.confirm("Tem certeza que deseja cancelar este pedido?")
    )
      return;

    try {
      setLoading(true);
      await onCancel();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number | string) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(typeof value === "string" ? parseFloat(value) : value);
  };

  const formatDate = (date: string | Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={`Detalhes do Pedido #${order.id}`}
      preventClose={loading}
      loading={loading}
      maxWidth="max-w-full"
      maxHeight="max-h-[90vh]"
      contentClassName="space-y-6"
      footer={
        <div className="flex items-center justify-between w-full gap-3">
          <div className="flex gap-2 flex-wrap">
            {statusConfig.canCancel && (
              <Button
                onClick={handleCancelOrder}
                disabled={loading}
                className="bg-red-500 hover:bg-red-600 text-white font-medium"
              >
                Cancelar Pedido
              </Button>
            )}
            {order.status === "ENVIADO" && (
              <Button
                variant="outline"
                disabled
                className="border-gray-300 text-gray-600"
              >
                Preciso de Ajuda
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="border-gray-300 hover:bg-gray-50"
            >
              Fechar
            </Button>
            {order.status !== "CANCELADO" && order.status !== "ENTREGUE" && (
              <Button
                className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold"
                disabled={loading}
              >
                Editar Pedido
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6 px-6 pb-6">
        {/* HEADER: STATUS & DATE */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">
              STATUS DO PEDIDO
            </p>
            <div
              className={`inline-block px-4 py-2 rounded-lg text-sm font-semibold border-2 ${statusConfig.color}`}
            >
              {statusConfig.label}
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-medium text-gray-500 mb-2">
              DATA DO PEDIDO
            </p>
            <p className="text-sm font-semibold text-gray-900">
              {formatDate(order.dataCompra)}
            </p>
          </div>
        </div>

        {/* ITEMS LIST - SEM CARDS */}
        <section>
          <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-yellow-600" /> Produtos (
            {order.produtos.length})
          </h3>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {order.produtos.map((item, index) => (
              <div key={item.id}>
                <div className="grid grid-cols-[80px_1fr_140px] gap-4">
                  <img
                    src={resolveProductImage(item.img)}
                    alt={item.nome}
                    className="h-20 w-20 rounded-md object-cover border border-gray-200"
                  />

                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900 break-words">
                        {item.nome}
                      </p>
                      {item.tamanho && (
                        <p className="text-xs text-gray-500 mt-1">
                          Tamanho:{" "}
                          <span className="font-semibold">{item.tamanho}</span>
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-gray-600">
                      Qtd:{" "}
                      <span className="font-bold text-sm">
                        {item.quantidade}x
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-col justify-between items-end">
                    <p className="text-base font-bold text-yellow-600">
                      {formatCurrency(item.valor)}
                    </p>
                  </div>
                </div>
                {index < order.produtos.length - 1 && (
                  <div className="mt-4 border-b border-gray-200" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* PRICING BREAKDOWN */}
        <section className="space-y-3 py-4 border-y border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 font-medium">
              Subtotal (produtos)
            </span>
            <span className="font-semibold text-gray-900">
              {formatCurrency(order.valorProdutos)}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 font-medium flex items-center gap-2">
              <Truck className="h-4 w-4" /> Frete
            </span>
            <span className="font-semibold text-gray-900">
              {order.valorFrete > 0
                ? formatCurrency(order.valorFrete)
                : "Grátis"}
            </span>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="font-bold text-gray-900 text-base">Total</span>
            <span className="text-lg font-bold text-yellow-600">
              {formatCurrency(order.valorTotal)}
            </span>
          </div>
        </section>

        {/* DELIVERY INFO */}
        <section>
          <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-yellow-600" /> Informações de
            Entrega
          </h3>

          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-2">
                Forma de Entrega
              </p>
              <p className="text-base font-semibold text-gray-900">
                {order.formaEntrega === "RETIRADA"
                  ? "🏪 Retirada na Loja"
                  : "🚚 Entrega em Endereço"}
              </p>
            </div>

            {order.enderecoEntrega && (
              <div className="border-t pt-5">
                <p className="text-xs font-bold text-gray-500 uppercase mb-3">
                  Endereço de Entrega
                </p>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-900 font-semibold">
                    {order.enderecoEntrega.rua}, {order.enderecoEntrega.numero}
                  </p>
                  {order.enderecoEntrega.complemento && (
                    <p className="text-gray-600">
                      Complemento: {order.enderecoEntrega.complemento}
                    </p>
                  )}
                  <p className="text-gray-600">
                    {order.enderecoEntrega.bairro},{" "}
                    {order.enderecoEntrega.cidade} -{" "}
                    {order.enderecoEntrega.estado}
                  </p>
                  <p className="text-gray-600">
                    CEP:{" "}
                    <span className="font-mono font-semibold">
                      {order.enderecoEntrega.cep}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {order.dataEntregaPrevista && (
              <div className="border-t pt-5">
                <p className="text-xs font-bold text-gray-500 mb-2 uppercase">
                  Data Prevista de Entrega
                </p>
                <p className="text-base font-semibold text-gray-900">
                  {formatDate(order.dataEntregaPrevista)}
                </p>
              </div>
            )}

            {order.codigoRastreamento && (
              <div className="border-t pt-5">
                <p className="text-xs font-bold text-gray-500 mb-2 uppercase">
                  Código de Rastreamento
                </p>
                <p className="text-sm font-mono font-semibold text-gray-900">
                  {order.codigoRastreamento}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* OBSERVATIONS */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <FileText className="h-5 w-5 text-yellow-600" /> Observações
              Internas
            </h3>
            {!isEditingObservations && (
              <button
                onClick={() => setIsEditingObservations(true)}
                className="text-xs text-yellow-600 hover:text-yellow-700 font-bold bg-yellow-50 px-3 py-1 rounded-md border border-yellow-200 transition-colors"
              >
                ✏️ Editar
              </button>
            )}
          </div>

          {isEditingObservations ? (
            <div className="space-y-3">
              <textarea
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                maxLength={1000}
                rows={4}
                className="w-full rounded-lg border-2 border-yellow-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-2 focus:ring-yellow-200 focus:outline-none bg-white"
                placeholder="Adicione observações internas sobre o pedido..."
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {observations.length}/1000 caracteres
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsEditingObservations(false);
                      setObservations(order.observacoes || "");
                    }}
                    disabled={loading}
                    className="text-xs px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 font-medium text-gray-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveObservations}
                    disabled={loading}
                    className="text-xs px-4 py-2 rounded-md bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold disabled:opacity-50 transition-colors"
                  >
                    💾 Salvar
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed border-t pt-4">
              {order.observacoes || (
                <span className="text-gray-400 italic">
                  Nenhuma observação adicionada
                </span>
              )}
            </div>
          )}
        </section>
      </div>
    </ModalBase>
  );
}
