import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import { WishlistProvider } from "@/contexts/wishlist-context";
import { CartModal } from "@/components/cart/cart-modal";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const montserrat = Montserrat({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-bebas",
});

export const metadata: Metadata = {
  title: "MPFitness Store - Calçados, Roupas, Suplementos e Equipamentos",
  description:
    "Sua loja de fitness completa. Encontre os melhores suplementos, roupas de academia e tênis esportivos com os melhores preços.",
  keywords: [
    "fitness",
    "suplementos",
    "roupas de academia",
    "tênis esportivos",
    "whey protein",
    "creatina",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${montserrat.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              {children}
              <CartModal />
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
        <Analytics />
        <Toaster position="top-right" richColors theme="light" closeButton />
      </body>
    </html>
  );
}
