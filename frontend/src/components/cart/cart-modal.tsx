"use client";

import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, ShoppingBag, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart-context";
import { ScrollArea } from "@/components/ui/scroll-area";

export function CartModal() {
  const {
    items,
    isOpen,
    setIsOpen,
    removeItem,
    updateQuantity,
    totalItems,
    totalPrice,
  } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side="right"
        className="w-full sm:w-[450px] bg-white p-0 flex flex-col"
        aria-describedby={undefined}
      >
        <SheetHeader className="px-4 py-4 border-b">
          <SheetTitle className="flex items-center gap-2 text-lg font-semibold">
            <ShoppingBag className="h-5 w-5" />
            Carrinho ({totalItems} {totalItems === 1 ? "item" : "itens"})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
              <ShoppingBag className="h-10 w-10 text-gray-400" />
            </div>
            <p className="text-gray-500 text-center">Seu carrinho esta vazio</p>
            <Button
              onClick={() => setIsOpen(false)}
              className="bg-[#FFC107] text-black hover:bg-[#FFA000]"
            >
              Continuar Comprando
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-4">
              <div className="flex flex-col gap-4 py-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 pb-4 border-b last:border-b-0 hover:bg-gray-50 p-2 rounded-lg transition-colors"
                  >
                    <div className="relative w-28 h-28 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <h4 className="font-semibold text-sm line-clamp-2 text-[#212121]">
                        {item.name}
                      </h4>
                      {item.size && (
                        <p className="text-xs text-gray-500 mt-1">
                          Tamanho: {item.size}
                        </p>
                      )}
                      <div className="flex-1 flex flex-col justify-between mt-2">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="w-8 h-8 rounded-full border-2 border-[#FFC107] flex items-center justify-center hover:bg-[#FFC107] hover:text-white transition-colors"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="text-sm font-bold w-8 text-center text-[#212121]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="w-8 h-8 rounded-full border-2 border-[#FFC107] flex items-center justify-center hover:bg-[#FFC107] hover:text-white transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#212121]">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                            {item.originalPrice && (
                              <span className="text-xs text-gray-400 line-through">
                                {formatPrice(
                                  item.originalPrice * item.quantity,
                                )}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="border-t p-4 space-y-3">
              <div className="bg-[#FFF8DC] rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    Subtotal ({items.length}{" "}
                    {items.length === 1 ? "item" : "itens"})
                  </span>
                  <span className="font-bold text-[#212121]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <span className="text-[#212121] font-bold">Total</span>
                <span className="font-bold text-xl text-[#FFA000]">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Frete calculado no checkout
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <Button
                  asChild
                  className="w-full bg-[#FFC107] text-black hover:bg-[#FFA000] font-semibold"
                >
                  <Link href="/checkout" onClick={() => setIsOpen(false)}>
                    Finalizar Compra
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setIsOpen(false)}
                >
                  Continuar Comprando
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
