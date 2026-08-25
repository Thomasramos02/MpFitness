"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useWishlist } from "@/contexts/wishlist-context";
import { useCart } from "@/contexts/cart-context";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BarChart3, ShoppingCart, Trash2 } from "lucide-react";

export default function ComparePage() {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addItem } = useCart();

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const handleAddToCart = (
    id: string,
    name: string,
    price: number,
    image: string,
  ) => {
    addItem({
      id,
      name,
      price,
      image,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-10 md:py-12">
          <p className="text-sm uppercase tracking-[0.2em] text-[#FFA000]">
            Comparador
          </p>
          <h1 className="mt-3 text-3xl md:text-4xl font-bold text-[#212121]">
            Comparacao de produtos
          </h1>

          {wishlistItems.length === 0 ? (
            <div className="mt-8 rounded-[2rem] border border-[#EEEEEE] bg-white py-16 text-center shadow-sm">
              <BarChart3 className="h-20 w-20 text-gray-300 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-700 mb-3">
                Nenhum produto na lista
              </h2>
              <p className="text-gray-500 mb-8">
                Use o botao de favoritos nos cards para montar sua lista de
                produtos.
              </p>
              <Link href="/produtos">
                <Button className="bg-[#FFC107] text-black hover:bg-[#FFA000] px-8 py-6 text-lg font-semibold">
                  Explorar produtos
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mt-8 overflow-x-auto rounded-[2rem] border border-[#EEEEEE] bg-white shadow-sm">
              <table className="w-full min-w-[760px]">
                <thead className="bg-gray-50 text-left text-sm text-gray-600">
                  <tr>
                    <th className="px-4 py-4 font-semibold">Produto</th>
                    <th className="px-4 py-4 font-semibold text-right">
                      Preco
                    </th>
                    <th className="px-4 py-4 font-semibold text-right">
                      Acoes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {wishlistItems.map((item) => (
                    <tr key={item.id} className="border-t border-[#EEEEEE]">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 rounded-lg object-cover border border-[#EEEEEE]"
                          />
                          <div>
                            <Link
                              href={`/produtos/${item.id}`}
                              className="font-semibold text-[#212121] hover:text-[#8A6A00]"
                            >
                              {item.name}
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right font-semibold text-[#212121]">
                        {formatPrice(item.price)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            className="bg-[#FFC107] text-black hover:bg-[#FFA000]"
                            onClick={() =>
                              handleAddToCart(
                                item.id,
                                item.name,
                                item.price,
                                item.image,
                              )
                            }
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Carrinho
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeFromWishlist(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
