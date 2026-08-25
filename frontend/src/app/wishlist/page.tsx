"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useWishlist } from "@/contexts/wishlist-context";
import { useCart } from "@/contexts/cart-context";
import { Trash2, ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addItem } = useCart();

  const handleAddToCart = (item: (typeof wishlistItems)[0]) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Header />

      <main className="container mx-auto px-4 py-8 md:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link href="/" className="hover:text-[#FFC107]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#212121]">Wishlist</span>
        </div>

        <h1
          className="text-4xl md:text-5xl font-bold mb-8"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          Minha Wishlist
        </h1>

        {wishlistItems.length === 0 ? (
          <div className="rounded-[2rem] border border-[#EEEEEE] bg-white py-16 text-center shadow-sm">
            <Heart className="h-24 w-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-600 mb-4">
              Sua wishlist está vazia
            </h2>
            <p className="text-gray-500 mb-8">
              Salve itens na sua wishlist para depois!
            </p>
            <Link href="/produtos">
              <Button className="bg-[#FFC107] text-black hover:bg-[#FFA000] px-8 py-6 text-lg font-semibold">
                Busque Produtos
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[2rem] border border-[#EEEEEE] bg-white shadow-sm">
            {/* Header */}
            <div className="hidden grid-cols-12 gap-4 border-b bg-gray-50 p-4 text-sm font-semibold text-gray-600 md:grid">
              <div className="col-span-6">Produto</div>
              <div className="col-span-2 text-center">Preço</div>
              <div className="col-span-2 text-center">Estoque</div>
              <div className="col-span-2 text-center">Ações</div>
            </div>

            {/* Items */}
            {wishlistItems.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-4 border-b p-4 md:grid-cols-12 md:items-center md:p-5"
              >
                {/* Product */}
                <div className="col-span-6 flex items-center gap-4">
                  <div className="relative h-20 w-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#212121]">{item.name}</h3>
                    <div className="mt-2 space-y-1 text-sm text-gray-500 md:hidden">
                      <p>Preco: R$ {item.price.toFixed(2).replace(".", ",")}</p>
                      <p>Disponibilidade: Em estoque</p>
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="col-span-2 hidden text-center md:block">
                  <span className="font-bold text-[#212121]">
                    R$ {item.price.toFixed(2).replace(".", ",")}
                  </span>
                </div>

                {/* Stock Status */}
                <div className="col-span-2 hidden text-center md:block">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    Em estoque
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end md:justify-center">
                  <Button
                    onClick={() => handleAddToCart(item)}
                    className="bg-[#FFC107] text-black hover:bg-[#FFA000]"
                    size="sm"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Adiconar ao carrinho
                  </Button>
                  <Button
                    onClick={() => removeFromWishlist(item.id)}
                    variant="outline"
                    size="sm"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
