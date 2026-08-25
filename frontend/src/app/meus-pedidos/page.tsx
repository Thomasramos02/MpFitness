"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Calendar,
  CheckCircle,
  ChevronRight,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import {
  statusLabels,
  statusColors,
  type Order,
  type OrderStatus,
} from "@/lib/orders-data";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { listCustomerOrders } from "@/services/orders-service";
import { createPaymentPreference } from "@/services/payments-service";

const timelineByStatus: Record<OrderStatus, string[]> = {
  AGUARDANDO_PAGAMENTO: [
    "Pedido recebido",
    "Aguardando confirmação de pagamento",
  ],
  PAGO: ["Pedido recebido", "Pagamento aprovado"],
  EM_SEPARACAO: [
    "Pedido recebido",
    "Pagamento aprovado",
    "Separação em estoque",
  ],
  ENVIADO: [
    "Pedido recebido",
    "Pagamento aprovado",
    "Separação em estoque",
    "Coletado pela transportadora",
    "Em rota",
  ],
  ENTREGUE: [
    "Pedido recebido",
    "Pagamento aprovado",
    "Separação em estoque",
    "Coletado pela transportadora",
    "Saiu para entrega",
    "Entregue",
  ],
  CANCELADO: [
    "Pedido recebido",
    "Solicitação de cancelamento",
    "Pedido cancelado",
  ],
  RESERVA_EXPIRADA: ["Pedido recebido", "Reserva expirada"],
};

export default function MyOrdersPage() {
  const { isAuthenticated, isBootstrapping, token, user } = useAuth();
  const { toastSuccess, toastError, toastWarning } = useSonnerToast();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(false);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [continuingPaymentId, setContinuingPaymentId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (
      isBootstrapping ||
      !isAuthenticated ||
      !token ||
      typeof user?.id !== "number"
    ) {
      if (!isAuthenticated) {
        setUserOrders([]);
      }
      return;
    }

    const loadOrders = async () => {
      try {
        setLoadingOrders(true);
        setOrdersError(null);
        const items = await listCustomerOrders(user.id, token);
        setUserOrders(items);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Nao foi possivel carregar os pedidos";
        setOrdersError(message);
        toastError("Erro ao carregar pedidos", message);
      } finally {
        setLoadingOrders(false);
      }
    };

    void loadOrders();
  }, [isAuthenticated, isBootstrapping, token, user?.id]);

  const buyAgainItems = useMemo(() => {
    const ordered = userOrders.flatMap((order) => order.items);
    const unique = new Map<string, (typeof ordered)[number]>();

    for (const item of ordered) {
      if (!unique.has(item.id)) {
        unique.set(item.id, item);
      }
    }

    return Array.from(unique.values()).slice(0, 4);
  }, [userOrders]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const formatCountdown = (expiresAt?: string) => {
    if (!expiresAt) {
      return null;
    }

    const remainingMs = new Date(expiresAt).getTime() - now;
    if (Number.isNaN(remainingMs)) {
      return null;
    }

    if (remainingMs <= 0) {
      return "expirado";
    }

    const totalSeconds = Math.floor(remainingMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  };

  const isPaymentResumable = (order: Order) =>
    order.status === "AGUARDANDO_PAGAMENTO" &&
    (() => {
      if (!order.expiresAt) {
        return false;
      }

      const expirationMs = new Date(order.expiresAt).getTime();
      return !Number.isNaN(expirationMs) && expirationMs > now;
    })();

  const resolvePaymentUrl = async (order: Order) => {
    if (order.initPoint) {
      return order.initPoint;
    }

    if (order.sandboxInitPoint) {
      return order.sandboxInitPoint;
    }

    if (!token) {
      return null;
    }

    const preference = await createPaymentPreference(order.rawId, token);
    return preference.initPoint || preference.sandboxInitPoint || null;
  };

  const handleContinuePayment = async (order: Order) => {
    if (!token) {
      return;
    }

    if (!isPaymentResumable(order)) {
      toastWarning(
        "Pagamento expirado",
        "Esse pedido já passou do prazo para pagamento.",
      );
      return;
    }

    setContinuingPaymentId(order.rawId);

    try {
      const paymentUrl = await resolvePaymentUrl(order);

      if (!paymentUrl) {
        toastError(
          "Pagamento indisponível",
          "Não foi possível abrir a página de pagamento agora.",
        );
        return;
      }

      window.location.href = paymentUrl;
    } catch (error) {
      toastError(
        "Erro ao retomar pagamento",
        error instanceof Error ? error.message : "Tente novamente em instantes",
      );
    } finally {
      setContinuingPaymentId(null);
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case "AGUARDANDO_PAGAMENTO":
        return <Clock className="h-5 w-5" />;
      case "PAGO":
        return <CreditCard className="h-5 w-5" />;
      case "EM_SEPARACAO":
        return <Package className="h-5 w-5" />;
      case "ENVIADO":
        return <Truck className="h-5 w-5" />;
      case "ENTREGUE":
        return <CheckCircle className="h-5 w-5" />;
      case "CANCELADO":
        return <XCircle className="h-5 w-5" />;
      case "RESERVA_EXPIRADA":
        return <XCircle className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main
        className="flex-1"
        style={{
          backgroundImage: "linear-gradient(to bottom right, #f3f4f6, #e5e7eb)",
        }}
      >
        <div className="bg-[#000000] text-white py-8 sm:py-12">
          <div className="container mx-auto px-4">
            <h1 className="text-2xl font-bold mb-2 sm:text-3xl md:text-4xl">
              Pos-compra e pedidos
            </h1>
            <p className="text-sm text-gray-400 sm:text-base">
              Timeline, notificacoes e recompra em um unico lugar
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6 md:py-10 space-y-6 md:space-y-8">
          {!isAuthenticated && !isBootstrapping && (
            <section className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-5 text-amber-800">
              <p>Voce precisa entrar para visualizar seus pedidos.</p>
              <Link
                href="/login?next=/meus-pedidos"
                className="mt-3 inline-block font-semibold underline"
              >
                Ir para login
              </Link>
            </section>
          )}

          {ordersError && (
            <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-5 text-red-700">
              <p>{ordersError}</p>
            </section>
          )}

          {loadingOrders && isAuthenticated && (
            <section className="rounded-[1.75rem] border border-[#EEEEEE] bg-white p-5 text-sm text-gray-600">
              Carregando pedidos...
            </section>
          )}

          {isAuthenticated && !loadingOrders && (
            <>
              <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-white/60 bg-white/80 backdrop-blur-sm shadow-lg shadow-black/5 p-5 sm:p-6">
                  <h2 className="font-semibold">Notificacoes pos-compra</h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Escolha como quer receber atualizacoes de status, entrega e
                    recompra.
                  </p>

                  <div className="mt-4 space-y-3">
                    <label className="flex items-center gap-3 text-sm text-gray-700">
                      <Checkbox
                        checked={notifyEmail}
                        onCheckedChange={(value) =>
                          setNotifyEmail(value === true)
                        }
                      />
                      Receber por e-mail
                    </label>
                    <label className="flex items-center gap-3 text-sm text-gray-700">
                      <Checkbox
                        checked={notifyWhatsApp}
                        onCheckedChange={(value) =>
                          setNotifyWhatsApp(value === true)
                        }
                      />
                      Receber por WhatsApp
                    </label>
                  </div>

                  <Button
                    variant="outline"
                    className="mt-5 w-full"
                    onClick={() =>
                      toastSuccess(
                        "Preferências salvas",
                        "Notificações atualizadas com sucesso",
                      )
                    }
                  >
                    Salvar preferencias
                  </Button>
                </div>
              </section>

              <section className="rounded-2xl border border-white/60 bg-white/80 backdrop-blur-sm shadow-lg shadow-black/5 p-5 sm:p-6">
                <h2 className="font-semibold">Comprar novamente</h2>
                <p className="mt-1 hidden text-sm text-gray-600 sm:block">
                  Reabasteca seus itens mais comprados em 1 clique.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {buyAgainItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#EEEEEE] p-3 sm:p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-24 w-full rounded-lg object-cover"
                      />
                      <p className="mt-2 text-sm font-semibold text-[#212121] line-clamp-2">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatPrice(item.price)}
                      </p>
                      <Button className="mt-3 w-full bg-[#FFC107] text-black hover:bg-[#FFA000]">
                        Comprar novamente
                      </Button>
                    </article>
                  ))}
                </div>
              </section>

              {userOrders.length === 0 ? (
                <div className="rounded-2xl border border-white/60 bg-white/80 backdrop-blur-sm shadow-lg shadow-black/5 p-12 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
                    <Package className="h-10 w-10 text-gray-400" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">
                    Nenhum pedido encontrado
                  </h2>
                  <p className="text-gray-500 mb-6">
                    Voce ainda nao fez nenhum pedido. Que tal comecar a comprar?
                  </p>
                  <Button
                    asChild
                    className="bg-[#FFC107] text-black hover:bg-[#FFA000]"
                  >
                    <Link href="/produtos">Ver produtos</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {userOrders.map((order) => (
                    <article
                      key={order.id}
                      className="overflow-hidden rounded-2xl border border-white/60 bg-white/80 backdrop-blur-sm shadow-lg shadow-black/5"
                    >
                      <div className="flex flex-col justify-between gap-4 border-b p-4 md:flex-row md:items-center md:p-6">
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Pedido</p>
                            <p className="font-semibold">{order.id}</p>
                          </div>
                          <div className="hidden h-10 w-px bg-gray-200 sm:block" />
                          <div style={{ minWidth: 120 }}>
                            <p className="text-sm text-gray-500">Data</p>
                            <p className="font-medium">
                              {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="hidden h-10 w-px bg-gray-200 sm:block" />
                          <div>
                            <p className="text-sm text-gray-500">Total</p>
                            <p className="font-semibold">
                              {formatPrice(order.total)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${statusColors[order.status]}`}
                          >
                            {getStatusIcon(order.status)}
                            {statusLabels[order.status]}
                          </span>
                          {isPaymentResumable(order) && order.expiresAt && (
                            <p className="text-xs font-medium text-amber-700">
                              Expira em {formatCountdown(order.expiresAt)}
                            </p>
                          )}
                          {order.status === "AGUARDANDO_PAGAMENTO" &&
                            order.expiresAt &&
                            new Date(order.expiresAt).getTime() <= now && (
                              <p className="text-xs font-medium text-red-600">
                                Pagamento expirado
                              </p>
                            )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                            className="w-full border-gray-200 sm:w-auto"
                          >
                            Ver timeline
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>

                      <div className="p-4 md:p-6">
                        <h3 className="mb-3 text-sm font-semibold text-gray-600">
                          Timeline do pedido
                        </h3>
                        <div className="hidden gap-2 sm:grid sm:grid-cols-2 lg:grid-cols-4">
                          {timelineByStatus[order.status].map((step) => (
                            <div
                              key={step}
                              className="rounded-lg border border-[#EEEEEE] px-3 py-2 text-xs text-gray-700"
                            >
                              {step}
                            </div>
                          ))}
                        </div>

                        <div className="space-y-2 sm:hidden">
                          {timelineByStatus[order.status]
                            .slice(0, 2)
                            .map((step) => (
                              <div
                                key={step}
                                className="rounded-lg border border-[#EEEEEE] px-3 py-2 text-xs text-gray-700"
                              >
                                {step}
                              </div>
                            ))}
                          {timelineByStatus[order.status].length > 2 && (
                            <p className="text-xs text-gray-500">
                              Abra o timeline para ver mais etapas.
                            </p>
                          )}
                        </div>

                        {isPaymentResumable(order) && (
                          <Button
                            className="mt-4 w-full bg-[#FFC107] text-black hover:bg-[#FFA000]"
                            disabled={continuingPaymentId === order.rawId}
                            onClick={() => void handleContinuePayment(order)}
                          >
                            {continuingPaymentId === order.rawId
                              ? "Abrindo pagamento..."
                              : "Continuar pagamento"}
                          </Button>
                        )}

                        {order.trackingCode && (
                          <div className="mt-4 flex items-start justify-between gap-3 rounded-lg bg-[#F5F5F5] p-3">
                            <span className="text-sm text-gray-700">
                              Rastreio:{" "}
                              <strong className="font-mono">
                                {order.trackingCode}
                              </strong>
                            </span>
                            <Button
                              variant="link"
                              className="h-auto p-0 text-[#000000]"
                            >
                              Ver mapa de entrega
                            </Button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />

      <Dialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Timeline detalhada - {selectedOrder?.id}</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 rounded-lg bg-[#F5F5F5] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-500">Status atual</p>
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium mt-1 ${statusColors[selectedOrder.status]}`}
                  >
                    {getStatusIcon(selectedOrder.status)}
                    {statusLabels[selectedOrder.status]}
                  </span>
                  {isPaymentResumable(selectedOrder) &&
                    selectedOrder.expiresAt && (
                      <p className="mt-2 text-sm font-medium text-amber-700">
                        Tempo restante:{" "}
                        {formatCountdown(selectedOrder.expiresAt)}
                      </p>
                    )}
                  {selectedOrder.status === "AGUARDANDO_PAGAMENTO" &&
                    selectedOrder.expiresAt &&
                    new Date(selectedOrder.expiresAt).getTime() <= now && (
                      <p className="mt-2 text-sm font-medium text-red-600">
                        Pagamento expirado
                      </p>
                    )}
                </div>
                {selectedOrder.trackingCode && (
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Codigo de rastreio</p>
                    <p className="font-mono font-medium">
                      {selectedOrder.trackingCode}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-semibold">Linha do tempo</h3>
                <ol className="space-y-2 list-decimal pl-5 text-sm text-gray-700">
                  {timelineByStatus[selectedOrder.status].map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium">Entrega</p>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.shippingAddress.street},{" "}
                      {selectedOrder.shippingAddress.number}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.shippingAddress.city} -{" "}
                      {selectedOrder.shippingAddress.state}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium">Data do pedido</p>
                    <p className="text-sm text-gray-600">
                      {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Truck className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium">Forma de entrega</p>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.formaEntrega === "ENTREGA"
                        ? "Entrega no endereço"
                        : "Retirada na loja"}
                    </p>
                  </div>
                </div>

                {selectedOrder.dataEntregaPrevista && (
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium">Previsão de entrega</p>
                      <p className="text-sm text-gray-600">
                        {formatDate(selectedOrder.dataEntregaPrevista)}
                      </p>
                    </div>
                  </div>
                )}

                {selectedOrder.observacoes && (
                  <div className="flex items-start gap-3 md:col-span-2">
                    <Package className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium">Observações</p>
                      <p className="text-sm text-gray-600">
                        {selectedOrder.observacoes}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-semibold">Itens do pedido</h3>
                <ul className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 rounded-lg border border-[#EEEEEE] p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-32 w-32 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#212121] truncate">
                          {item.name}
                        </p>
                        {item.size && (
                          <p className="text-xs text-gray-500">
                            Tamanho: {item.size}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">
                          Qtd: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-semibold shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button className="flex-1 bg-[#FFC107] text-black hover:bg-[#FFA000]">
                  Comprar novamente
                </Button>
                {isPaymentResumable(selectedOrder) ? (
                  <Button
                    className="flex-1 bg-[#1A1A1A] text-white hover:bg-[#000000]"
                    disabled={continuingPaymentId === selectedOrder.rawId}
                    onClick={() => void handleContinuePayment(selectedOrder)}
                  >
                    {continuingPaymentId === selectedOrder.rawId
                      ? "Abrindo pagamento..."
                      : "Continuar pagamento"}
                  </Button>
                ) : null}
                {/** Botão abre WhatsApp com mensagem pré-preenchida para suporte **/}
                <Button asChild variant="outline" className="flex-1">
                  <a
                    href={(() => {
                      const phone = "5537988493019"; // +55 37 98849-3019
                      const text = `Olá, tudo bem? Preciso de ajuda com o pedido ${selectedOrder?.id}.`;
                      return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
                    })()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Preciso de ajuda
                  </a>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
