"use client";

import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { calcularFreteBackend } from "@/services/freight-backend-service";
import { getStoredToken } from "@/lib/auth-storage";
import { useToast } from "@/hooks/use-toast";

export default function CarrinhoPage() {
  const { items, removeItem, updateQuantity, totalPrice } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  const { isAuthenticated } = useAuth();

  const [frete, setFrete] = useState<number>(0);
  const [freteLoading, setFreteLoading] = useState(false);

  const [cep, setCep] = useState<string | null>(null);
  const [hasAddress, setHasAddress] = useState(false);

  const router = useRouter();
  const { toast } = useToast();

  // fetch user's cep when they are authenticated
  useEffect(() => {
    let mounted = true;

    async function loadCep() {
      if (!isAuthenticated) {
        if (mounted) {
          setCep(null);
          setHasAddress(false);
        }
        return;
      }

      try {
        const token = getStoredToken();
        if (!token) {
          if (mounted) {
            setCep(null);
            setHasAddress(false);
          }
          return;
        }

        const r = await fetch("/api/clientes/endereco", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (r.ok) {
          const json = await r.json();
          const foundCep = json.cep || "";
          if (mounted) {
            setCep(foundCep || null);
            setHasAddress(Boolean(foundCep));
          }
        } else {
          if (mounted) {
            setCep(null);
            setHasAddress(false);
          }
        }
      } catch (e) {
        console.error("Erro ao buscar endereço do usuário", e);
        if (mounted) {
          setCep(null);
          setHasAddress(false);
        }
      }
    }

    void loadCep();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  // calculate frete only when user has an address and there are items
  useEffect(() => {
    let mounted = true;

    async function loadFrete() {
      if (!hasAddress || !cep) {
        if (mounted) setFrete(0);
        return;
      }

      if (items.length === 0) {
        if (mounted) setFrete(0);
        return;
      }

      try {
        setFreteLoading(true);
        const count = items.reduce((acc, it) => acc + it.quantity, 0);
        const res = await calcularFreteBackend(cep as string, count);
        if (mounted) setFrete(res.valorFrete);
      } catch (e) {
        console.error("Erro ao calcular frete", e);
        if (mounted) setFrete(0);
      } finally {
        if (mounted) setFreteLoading(false);
      }
    }

    void loadFrete();

    return () => {
      mounted = false;
    };
  }, [hasAddress, items, cep]);

  const showFrete = isAuthenticated && hasAddress;

  const total = subtotal;

  const handleFinalizar = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!hasAddress) {
      toast({
        title: "Endereço necessário",
        description:
          "Insira seu endereço no perfil antes de finalizar a compra.",
      });
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        {items.length === 0 ? (
          <section className="container mx-auto px-4 py-24 text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center">
                <ShoppingBag className="h-16 w-16 text-gray-400" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-[#212121] mb-2">
                  Seu carrinho está vazio
                </h1>
                <p className="text-gray-600 mb-6">
                  Explore nossos produtos e adicione algo ao seu carrinho!
                </p>
              </div>
              <Button
                asChild
                className="bg-[#FFC107] text-black hover:bg-[#FFA000]"
              >
                <Link href="/produtos">
                  Continuar Comprando
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </section>
        ) : (
          <section className="container mx-auto px-4 py-12">
            <h1 className="text-3xl md:text-4xl font-bold text-[#212121] mb-2">
              Seu Carrinho
            </h1>
            <p className="text-gray-600 mb-8">
              {items.length} {items.length === 1 ? "produto" : "produtos"} no
              carrinho
            </p>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Lista de Produtos */}
              <div className="md:col-span-2 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-6 border border-[#EEEEEE] hover:border-[#FFC107] transition-colors"
                  >
                    <div className="flex gap-6">
                      {/* Imagem */}
                      <div className="relative w-36 h-36 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      {/* Detalhes */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-lg text-[#212121] mb-2">
                            {item.name}
                          </h3>
                          {item.size && (
                            <p className="text-sm text-gray-500 mb-4">
                              Tamanho: {item.size}
                            </p>
                          )}
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              className="w-10 h-10 rounded-full border-2 border-[#FFC107] flex items-center justify-center hover:bg-[#FFC107] hover:text-white transition-colors"
                            >
                              <Minus className="h-5 w-5" />
                            </button>
                            <span className="text-lg font-bold w-8 text-center text-[#212121]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="w-10 h-10 rounded-full border-2 border-[#FFC107] flex items-center justify-center hover:bg-[#FFC107] hover:text-white transition-colors"
                            >
                              <Plus className="h-5 w-5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-end justify-between">
                          <div>
                            <p className="text-gray-600 text-sm mb-1">Preço</p>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-2xl text-[#212121]">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                              {item.originalPrice && (
                                <span className="text-sm text-gray-400 line-through">
                                  {formatPrice(
                                    item.originalPrice * item.quantity,
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-6 w-6" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Resumo do Pedido */}
              <div className="md:col-span-1">
                <div className="bg-white rounded-2xl p-6 border border-[#EEEEEE] sticky top-24">
                  <h2 className="font-bold text-xl text-[#212121] mb-6">
                    Resumo do Pedido
                  </h2>

                  <div className="space-y-4 pb-6 border-b border-gray-100">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-semibold text-[#212121]">
                        {formatPrice(subtotal)}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between pt-6 mb-6">
                    <span className="font-bold text-lg text-[#212121]">
                      Total
                    </span>
                    <span className="font-bold text-2xl text-[#FFA000]">
                      {formatPrice(total)}
                    </span>
                  </div>

                  <Button
                    onClick={handleFinalizar}
                    className="w-full bg-[#FFC107] text-black hover:bg-[#FFA000] font-bold text-base h-12 mb-3"
                  >
                    Finalizar Compra
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="w-full font-semibold"
                  >
                    <Link href="/produtos">Continuar Comprando</Link>
                  </Button>

                  <p className="text-xs text-gray-500 text-center mt-4">
                    ✓ Frete e impostos calculados no checkout
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
