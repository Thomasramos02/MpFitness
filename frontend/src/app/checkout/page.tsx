"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { finalizeOrder } from "@/services/orders-service";
import { createPaymentPreference } from "@/services/payments-service";
import {
  getCheckoutSessionId,
  sendCheckoutEvent,
  type CheckoutEtapa,
} from "@/services/checkout-analytics-service";

type DeliveryMode = "ENTREGA" | "RETIRADA";

interface AddressForm {
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
}

const INITIAL_ADDRESS: AddressForm = {
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  estado: "",
};

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, token, isAuthenticated } = useAuth();
  const { toastSuccess, toastError } = useSonnerToast();
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("ENTREGA");
  const [address, setAddress] = useState<AddressForm>(INITIAL_ADDRESS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sessionIdRef = useRef<string>(getCheckoutSessionId());
  const trackedEntriesRef = useRef<Set<CheckoutEtapa>>(new Set());
  const checkoutCompletedRef = useRef(false);

  const isAddressValid = useMemo(() => {
    if (deliveryMode !== "ENTREGA") {
      return true;
    }

    return (
      address.cep.trim().length > 0 &&
      address.rua.trim().length > 0 &&
      address.numero.trim().length > 0 &&
      address.bairro.trim().length > 0 &&
      address.cidade.trim().length > 0 &&
      address.estado.trim().length > 0
    );
  }, [address, deliveryMode]);

  const canSubmit =
    isAuthenticated &&
    items.length > 0 &&
    !!token &&
    typeof user?.id === "number" &&
    isAddressValid;

  const currentCheckoutStage = useMemo<CheckoutEtapa>(() => {
    if (!isAuthenticated) {
      return "IDENTIFICACAO";
    }

    if (deliveryMode === "ENTREGA" && !isAddressValid) {
      return "ENDERECO";
    }

    return "PAGAMENTO";
  }, [deliveryMode, isAddressValid, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || items.length === 0) {
      return;
    }

    if (trackedEntriesRef.current.has(currentCheckoutStage)) {
      return;
    }

    trackedEntriesRef.current.add(currentCheckoutStage);
    void sendCheckoutEvent({
      sessionId: sessionIdRef.current,
      clienteId: typeof user?.id === "number" ? user.id : undefined,
      etapa: currentCheckoutStage,
      evento: "ENTRADA",
    }).catch((eventError) => {
      console.error(
        "Falha ao registrar evento de entrada do checkout",
        eventError,
      );
    });
  }, [currentCheckoutStage, isAuthenticated, items.length, user?.id]);

  useEffect(() => {
    return () => {
      if (checkoutCompletedRef.current) {
        return;
      }

      if (!isAuthenticated || items.length === 0) {
        return;
      }

      void sendCheckoutEvent({
        sessionId: sessionIdRef.current,
        clienteId: typeof user?.id === "number" ? user.id : undefined,
        etapa: currentCheckoutStage,
        evento: "ABANDONO",
      }).catch(() => {
        // ignore analytics errors on navigation
      });
    };
  }, [currentCheckoutStage, isAuthenticated, items.length, user?.id]);

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const updateAddressField = (field: keyof AddressForm, value: string) => {
    setAddress((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!canSubmit || !token || typeof user?.id !== "number") {
      return;
    }

    setIsSubmitting(true);

    try {
      const finalized = await finalizeOrder({
        clienteId: user.id,
        token,
        formaEntrega: deliveryMode,
        enderecoEntrega:
          deliveryMode === "ENTREGA"
            ? {
                ...address,
                pais: "Brasil",
              }
            : undefined,
      });

      const preference = await createPaymentPreference(
        finalized.orderId,
        token,
      );

      void sendCheckoutEvent({
        sessionId: sessionIdRef.current,
        clienteId: user.id,
        etapa: currentCheckoutStage,
        evento: "CONCLUSAO",
      }).catch((eventError) => {
        console.error(
          "Falha ao registrar conclusao da etapa de checkout",
          eventError,
        );
      });

      void sendCheckoutEvent({
        sessionId: sessionIdRef.current,
        clienteId: user.id,
        etapa: "CONFIRMACAO",
        evento: "CONCLUSAO",
      }).catch((eventError) => {
        console.error("Falha ao registrar confirmacao do checkout", eventError);
      });

      checkoutCompletedRef.current = true;
      clearCart();
      toastSuccess("Pedido criado!", "Redirecionando para pagamento...");

      if (preference.initPoint) {
        window.location.href = preference.initPoint;
        return;
      }

      if (preference.sandboxInitPoint) {
        window.location.href = preference.sandboxInitPoint;
        return;
      }

      toastError(
        "Aviso",
        "Pedido criado, mas não foi possível iniciar o pagamento automaticamente",
      );
    } catch (submitError) {
      toastError(
        "Erro",
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível finalizar o pedido",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />

      <main className="flex-1">
        <section className="container mx-auto px-4 py-8 md:py-12">
          <p className="text-sm uppercase tracking-[0.2em] text-[#FFA000]">
            Checkout
          </p>
          <h1 className="mt-3 text-2xl font-bold text-[#212121] md:text-4xl">
            Finalizar pedido
          </h1>

          {!isAuthenticated && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
              <p>Voce precisa entrar para concluir o checkout.</p>
              <Link
                href="/login?next=/checkout"
                className="mt-3 inline-block font-semibold underline"
              >
                Ir para login
              </Link>
            </div>
          )}

          {isAuthenticated && items.length === 0 && (
            <div className="mt-6 rounded-2xl border border-[#EEEEEE] bg-white p-5">
              <p className="text-gray-700">
                Seu carrinho esta vazio no momento.
              </p>
              <Link
                href="/produtos"
                className="mt-3 inline-block text-[#8A6A00] underline"
              >
                Voltar para produtos
              </Link>
            </div>
          )}

          {isAuthenticated && items.length > 0 && (
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 md:p-6">
                <h2 className="text-lg font-semibold text-[#212121]">
                  Modo de Entrega
                </h2>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("ENTREGA")}
                    className={`rounded-xl border-2 px-4 py-4 text-left transition font-medium ${
                      deliveryMode === "ENTREGA"
                        ? "border-[#FFC107] bg-[#FFF7D8] text-[#212121]"
                        : "border-[#EEEEEE] bg-white text-gray-600 hover:border-[#FFC107]"
                    }`}
                  >
                    <p className="text-sm font-semibold">Entrega</p>
                    <p className="text-xs mt-1 text-gray-500">
                      No seu endereço
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("RETIRADA")}
                    className={`rounded-xl border-2 px-4 py-4 text-left transition font-medium ${
                      deliveryMode === "RETIRADA"
                        ? "border-[#FFC107] bg-[#FFF7D8] text-[#212121]"
                        : "border-[#EEEEEE] bg-white text-gray-600 hover:border-[#FFC107]"
                    }`}
                  >
                    <p className="text-sm font-semibold">Retirada</p>
                    <p className="text-xs mt-1 text-gray-500">Na loja</p>
                  </button>
                </div>

                {deliveryMode === "ENTREGA" && (
                  <div className="mt-5">
                    <h3 className="text-sm font-semibold text-[#212121] mb-4">
                      Dados de Entrega
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        placeholder="CEP"
                        value={address.cep}
                        onChange={(event) =>
                          updateAddressField("cep", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE]"
                      />
                      <Input
                        placeholder="Rua"
                        value={address.rua}
                        onChange={(event) =>
                          updateAddressField("rua", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE]"
                      />
                      <Input
                        placeholder="Número"
                        value={address.numero}
                        onChange={(event) =>
                          updateAddressField("numero", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE]"
                      />
                      <Input
                        placeholder="Complemento (opcional)"
                        value={address.complemento}
                        onChange={(event) =>
                          updateAddressField("complemento", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE]"
                      />
                      <Input
                        placeholder="Bairro"
                        value={address.bairro}
                        onChange={(event) =>
                          updateAddressField("bairro", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE]"
                      />
                      <Input
                        placeholder="Cidade"
                        value={address.cidade}
                        onChange={(event) =>
                          updateAddressField("cidade", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE]"
                      />
                      <Input
                        placeholder="Estado (UF)"
                        value={address.estado}
                        onChange={(event) =>
                          updateAddressField("estado", event.target.value)
                        }
                        className="rounded-xl border-[#EEEEEE] sm:col-span-2"
                        maxLength={2}
                      />
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleSubmit}
                  disabled={!canSubmit || isSubmitting}
                  className="mt-6 w-full bg-[#FFC107] text-black hover:bg-[#FFA000] font-bold h-12 rounded-xl"
                >
                  {isSubmitting ? "Processando..." : "Finalizar e Pagar"}
                </Button>
              </section>

              <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 md:p-6">
                <h2 className="text-lg font-semibold text-[#212121]">Resumo</h2>

                <div className="mt-4 space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 rounded-xl border border-[#EEEEEE] p-3 hover:border-[#FFC107] transition-colors"
                    >
                      {/* Imagem do Produto */}
                      <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      {/* Detalhes do Produto */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#212121] line-clamp-2">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Quantidade: {item.quantity}
                          </p>
                          {item.size && (
                            <p className="text-xs text-gray-500">
                              Tamanho: {item.size}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Preço */}
                      <div className="text-right flex flex-col justify-between">
                        <p className="text-xs text-gray-500">Unitário</p>
                        <p className="text-sm font-semibold text-[#212121]">
                          {formatPrice(item.price)}
                        </p>
                        <div className="text-xs text-gray-400 mt-1 border-t border-gray-200 pt-1">
                          <p className="font-semibold text-[#FFA000]">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-t border-[#EEEEEE] pt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>
                      Subtotal (
                      {items.reduce((acc, it) => acc + it.quantity, 0)} itens)
                    </span>
                    <span className="font-medium">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-base font-bold text-[#212121] bg-[#FFF7D8] -mx-5 -mb-5 px-5 py-4 rounded-b-2xl">
                    <span>Total a pagar</span>
                    <span className="text-2xl text-[#FFA000]">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
