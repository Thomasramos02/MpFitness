"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { useCart } from "@/contexts/cart-context";
import { useWishlist } from "@/contexts/wishlist-context";

interface ProductCardProps {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating: number;
  reviews: number;
  image: string;
  href?: string;
  isNew?: boolean;
  isCombo?: boolean;
}

export function ProductCard({
  id,
  name,
  brand,
  price,
  originalPrice,
  discount,
  rating,
  reviews,
  image,
  href,
  isNew,
  isCombo,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addItem } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const productHref = href || `/produtos/${id}`;
  const productInWishlist = isInWishlist(id);

  const handleAddToCart = () => {
    addItem({
      id,
      name,
      price,
      originalPrice,
      image,
    });
  };

  const toggleWishlist = () => {
    if (productInWishlist) {
      removeFromWishlist(id);
      return;
    }

    addToWishlist({
      id,
      name,
      price,
      image,
    });
  };

  return (
    <div
      className="bg-white rounded-2xl overflow-hidden border border-[#EEEEEE] group hover:shadow-lg transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-[#F5F5F5] overflow-hidden">
        {isCombo && (
          <span className="absolute top-4 left-4 bg-[#673AB7] text-white text-sm font-semibold px-3 py-1 rounded-full z-10">
            🎁 COMBO
          </span>
        )}
        {discount && !isCombo && (
          <span className="absolute top-4 left-4 bg-[#D32F2F] text-white text-sm font-semibold px-3 py-1 rounded-full z-10">
            -{discount}%
          </span>
        )}
        {isNew && !discount && !isCombo && (
          <span className="absolute top-4 left-4 bg-[#FFC107] text-black text-sm font-semibold px-3 py-1 rounded-full z-10">
            Novo
          </span>
        )}

        <Link href={productHref}>
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Quick Actions */}
        <div
          className={`absolute top-4 right-4 flex flex-col gap-2 transition-all duration-300 ${isHovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"}`}
        >
          <button
            onClick={toggleWishlist}
            className="bg-white p-2 rounded-full shadow-md hover:bg-[#FFC107] transition-colors"
            aria-label="Adicionar aos favoritos"
          >
            <Heart
              className={`h-4 w-4 ${productInWishlist ? "fill-[#D32F2F] text-[#D32F2F]" : "text-[#212121]"}`}
            />
          </button>
          <button
            className="bg-white p-2 rounded-full shadow-md hover:bg-[#FFC107] transition-colors"
            aria-label="Visualização rápida"
          >
            <Eye className="h-4 w-4 text-[#212121]" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-sm text-[#616161] mb-1">{brand}</p>
        <Link href={productHref}>
          <h3
            className="font-bold text-[#212121] mb-2 hover:text-[#000000] transition-colors line-clamp-2"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < Math.floor(rating) ? "text-[#FFA000] fill-[#FFA000]" : "text-gray-300"}`}
              />
            ))}
          </div>
          <span className="text-sm text-[#616161]">({reviews} avaliações)</span>
        </div>

        {/* Price and Cart */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {originalPrice && (
              <span className="text-sm text-[#757575] line-through">
                R${originalPrice.toFixed(2)}
              </span>
            )}
            <span className="font-bold text-[#212121] text-lg">
              R${price.toFixed(2)}
            </span>
          </div>
          <button
            onClick={handleAddToCart}
            className="bg-[#000000] text-white p-3 rounded-full hover:bg-[#FFC107] hover:text-black transition-colors"
            aria-label="Adicionar ao carrinho"
          >
            <ShoppingBag className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
