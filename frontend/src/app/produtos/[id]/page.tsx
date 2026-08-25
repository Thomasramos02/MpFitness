"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  Heart,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useCart } from "@/contexts/cart-context";
import { useWishlist } from "@/contexts/wishlist-context";
import { useCatalogProducts } from "@/hooks/use-catalog-products";
import type { Product } from "@/lib/products-data";
import {
  getComparableProducts,
  getProductFitnessContent,
} from "@/lib/product-fitness-content";
import { getCatalogProductById } from "@/services/products-service";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { products: catalogProducts } = useCatalogProducts();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const isActiveRef = useRef(true);

  const loadProduct = useCallback(async () => {
    try {
      const item = await getCatalogProductById(id);
      if (!isActiveRef.current) {
        return;
      }

      if (!item) {
        setError("Produto nao encontrado");
      } else {
        setProduct(item);
        setError(null);
      }
    } catch (requestError) {
      if (isActiveRef.current) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Falha ao carregar produto",
        );
      }
    } finally {
      if (isActiveRef.current) {
        setLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    isActiveRef.current = true;
    void loadProduct();

    return () => {
      isActiveRef.current = false;
    };
  }, [loadProduct]);

  const fitnessContent = useMemo(() => {
    if (!product) {
      return null;
    }

    return getProductFitnessContent(product);
  }, [product]);

  const comparableProducts = useMemo(() => {
    if (!product || catalogProducts.length === 0) {
      return [];
    }

    return getComparableProducts(product, catalogProducts);
  }, [catalogProducts, product]);

  const relatedCombos = useMemo(() => {
    if (!product) {
      return [];
    }

    const currentProductId = String(product.id);

    const mapProductToDisplayItem = (item: Product) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      href: `/produtos/${item.id}`,
      isCurrentProduct: String(item.id) === currentProductId,
    });

    return catalogProducts
      .filter((catalogProduct) => {
        const isCombo =
          catalogProduct.isCombo === true ||
          catalogProduct.tipoProduto === "COMBO";

        if (String(catalogProduct.id) === currentProductId) {
          return isCombo && (catalogProduct.comboItems?.length ?? 0) > 0;
        }

        return (catalogProduct.comboItems || []).some(
          (comboItem) => String(comboItem.id) === currentProductId,
        );
      })
      .map((comboProduct) => {
        const comboProductDisplay = mapProductToDisplayItem(comboProduct);

        const items = (comboProduct.comboItems || [])
          .map((comboItem) => {
            const fullProduct = catalogProducts.find(
              (catalogProduct) =>
                String(catalogProduct.id) === String(comboItem.id),
            );

            if (fullProduct) {
              return mapProductToDisplayItem(fullProduct);
            }

            return {
              id: comboItem.id,
              name: comboItem.name || "Produto",
              price: comboItem.price ?? 0,
              image: "",
              href: `#`,
              isCurrentProduct: String(comboItem.id) === currentProductId,
            };
          })
          .filter(
            (comboItem) =>
              String(comboItem.id) !== currentProductId ||
              comboProductDisplay.id === currentProductId,
          );

        return {
          comboProduct: comboProductDisplay,
          items,
        };
      });
  }, [catalogProducts, product]);

  const handleAddComboToCart = useCallback(
    (
      items: Array<{ id: string; name: string; price: number; image: string }>,
    ) => {
      items.forEach((comboItem) => {
        addItem({
          id: String(comboItem.id),
          name: comboItem.name,
          price: comboItem.price,
          image: comboItem.image,
        });
      });
    },
    [addItem],
  );

  const handleAddToCart = useCallback(
    (item: Product) => {
      addItem({
        id: item.id,
        name: item.name,
        price: item.price,
        originalPrice: item.originalPrice,
        image: item.image,
      });
    },
    [addItem],
  );

  const handleToggleWishlist = useCallback(() => {
    if (!product) {
      return;
    }

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      return;
    }

    addToWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  }, [addToWishlist, isInWishlist, product, removeFromWishlist]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-10">
        {loading && <p className="text-gray-600">Carregando produto...</p>}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <p>{error}</p>
            <Link href="/produtos" className="mt-3 inline-block underline">
              Voltar para produtos
            </Link>
          </div>
        )}

        {!loading && product && fitnessContent && (
          <div className="space-y-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-2xl border border-[#EEEEEE] bg-white p-4">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-72 w-full rounded-xl object-cover sm:h-96 md:h-105"
                />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-gray-500 sm:text-sm">
                  {product.brand}
                </p>
                <h1 className="mt-2 text-2xl font-bold text-[#212121] sm:text-3xl">
                  {product.name}
                </h1>

                <div className="mt-4 flex items-center gap-3">
                  {product.originalPrice && (
                    <span className="text-sm text-gray-500 line-through sm:text-base">
                      R$ {product.originalPrice.toFixed(2)}
                    </span>
                  )}
                  <span className="text-2xl font-bold text-[#212121] sm:text-3xl">
                    R$ {product.price.toFixed(2)}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-7 text-gray-700 sm:text-base">
                  {product.description}
                </p>

                <div className="mt-5 rounded-xl border border-[#EEEEEE] bg-white p-4">
                  <p className="text-sm font-semibold text-[#212121]">
                    Objetivos
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {fitnessContent.goals.map((goal) => (
                      <span
                        key={goal}
                        className="rounded-full border border-[#FFC107]/30 bg-[#FFC107]/10 px-3 py-1 text-xs font-semibold text-[#8A6A00]"
                      >
                        {goal}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-4 text-sm text-gray-600">
                  Estoque:{" "}
                  {product.stock > 0
                    ? `${product.stock} unidades`
                    : "Indisponivel"}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock <= 0}
                  >
                    Adicionar ao carrinho
                  </Button>
                  <Button variant="outline" onClick={handleToggleWishlist}>
                    <Heart
                      className={`mr-2 h-4 w-4 ${product && isInWishlist(product.id) ? "fill-current" : ""}`}
                    />
                    {product && isInWishlist(product.id)
                      ? "Remover dos favoritos"
                      : "Salvar nos favoritos"}
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/produtos">Voltar para catalogo</Link>
                  </Button>
                </div>

                {relatedCombos.length > 0 && (
                  <section className="mt-6 space-y-4">
                    {relatedCombos.map(({ comboProduct, items }) => (
                      <div
                        key={comboProduct.id}
                        className="rounded-2xl border border-[#EEEEEE] bg-white p-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-[#212121]">
                                Combo relacionado
                              </h3>
                              {comboProduct.isCurrentProduct && (
                                <span className="rounded-full border border-[#FFC107]/30 bg-[#FFC107]/10 px-2 py-0.5 text-[11px] font-semibold text-[#8A6A00]">
                                  Este produto é o combo
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                              Este produto faz parte do combo{" "}
                              {comboProduct.name}.
                            </p>
                          </div>

                          <Button
                            size="sm"
                            onClick={() => handleAddComboToCart(items)}
                          >
                            Adicionar combo completo
                          </Button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {items.map((comboItem) => (
                            <div
                              key={comboItem.id}
                              className={`flex items-center gap-3 rounded-xl border p-3 ${comboItem.isCurrentProduct ? "border-[#FFC107]/40 bg-[#FFC107]/5" : "border-[#EEEEEE]"}`}
                            >
                              {comboItem.image ? (
                                <img
                                  src={comboItem.image}
                                  alt={comboItem.name}
                                  className="h-20 w-20 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="h-20 w-20 rounded-lg bg-gray-100" />
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-semibold text-[#212121] line-clamp-2">
                                    {comboItem.name}
                                  </h4>
                                  {comboItem.isCurrentProduct && (
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                      Você está aqui
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-gray-500">
                                  R$ {comboItem.price.toFixed(2)}
                                </p>
                                <div className="mt-3 flex gap-2">
                                  <Button
                                    size="sm"
                                    className="flex-1"
                                    onClick={() =>
                                      addItem({
                                        id: String(comboItem.id),
                                        name: comboItem.name,
                                        price: comboItem.price,
                                        image: comboItem.image,
                                      })
                                    }
                                  >
                                    Adicionar
                                  </Button>
                                  <Button size="sm" variant="outline" asChild>
                                    <Link href={comboItem.href}>Ver</Link>
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </section>
                )}
              </div>
            </div>

            <section className="md:hidden">
              <Accordion type="single" collapsible defaultValue="more-details">
                <AccordionItem
                  value="more-details"
                  className="rounded-2xl border border-[#EEEEEE] bg-white px-4"
                >
                  <AccordionTrigger className="py-4 text-base font-semibold text-[#212121] hover:no-underline">
                    Mais detalhes do produto
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-1">
                      <div className="rounded-xl border border-[#EEEEEE] p-4">
                        <h2 className="text-sm font-bold text-[#212121]">
                          Composicao e ingredientes
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-gray-700">
                          {fitnessContent.ingredients.map((ingredient) => (
                            <li
                              key={ingredient}
                              className="flex items-start gap-2"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                              <span>{ingredient}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#EEEEEE] p-4">
                        <h2 className="text-sm font-bold text-[#212121]">
                          Modo de uso
                        </h2>
                        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-700">
                          {fitnessContent.usage.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="rounded-xl border border-[#EEEEEE] p-4">
                        <h2 className="text-sm font-bold text-[#212121]">
                          Tabela nutricional / tecnica
                        </h2>
                        <div className="mt-3 overflow-hidden rounded-lg border border-[#EEEEEE]">
                          <table className="w-full text-xs">
                            <tbody>
                              {fitnessContent.nutritionTable.map((row) => (
                                <tr
                                  key={row.label}
                                  className="border-t border-[#EEEEEE] first:border-t-0"
                                >
                                  <td className="px-3 py-2 text-[#212121]">
                                    {row.label}
                                  </td>
                                  <td className="px-3 py-2 text-right font-semibold text-[#212121]">
                                    {row.value}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#EEEEEE] p-4">
                        <h2 className="text-sm font-bold text-[#212121]">
                          Certificacoes e entrega
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-gray-700">
                          {fitnessContent.certifications.map(
                            (certification) => (
                              <li
                                key={certification}
                                className="flex items-start gap-2"
                              >
                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC107]" />
                                <span>{certification}</span>
                              </li>
                            ),
                          )}
                        </ul>
                        <p className="mt-3 flex items-start gap-2 text-sm text-gray-700">
                          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#212121]" />
                          <span>{fitnessContent.deliveryEta}</span>
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#EEEEEE] p-4">
                        <h2 className="text-sm font-bold text-[#212121]">
                          FAQ
                        </h2>
                        <div className="mt-3 space-y-3">
                          {fitnessContent.faqs.map((faq) => (
                            <div
                              key={faq.question}
                              className="rounded-lg border border-[#EEEEEE] p-3"
                            >
                              <p className="text-sm font-semibold text-[#212121]">
                                {faq.question}
                              </p>
                              <p className="mt-2 text-sm text-gray-600">
                                {faq.answer}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#EEEEEE] p-4">
                        <h2 className="text-sm font-bold text-[#212121]">
                          Comparacao com produtos similares
                        </h2>
                        <div className="mt-3 space-y-3">
                          {comparableProducts.map((item) => (
                            <article
                              key={item.id}
                              className="flex gap-3 rounded-lg border border-[#EEEEEE] p-3"
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-20 w-20 rounded-lg object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-semibold text-[#212121] line-clamp-2">
                                  {item.name}
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                  {item.brand}
                                </p>
                                <p className="mt-2 text-sm font-bold text-[#212121]">
                                  R$ {item.price.toFixed(2)}
                                </p>
                                <div className="mt-3 flex gap-2">
                                  <Button
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => handleAddToCart(item)}
                                  >
                                    Adicionar
                                  </Button>
                                  <Button size="sm" variant="outline" asChild>
                                    <Link href={`/produtos/${item.id}`}>
                                      Ver
                                    </Link>
                                  </Button>
                                </div>
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>

            <div className="hidden space-y-8 md:block">
              <section className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                  <h2 className="text-xl font-bold text-[#212121]">
                    Composicao e ingredientes
                  </h2>
                  <ul className="mt-4 space-y-2 text-sm text-gray-700">
                    {fitnessContent.ingredients.map((ingredient) => (
                      <li key={ingredient} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                  <h2 className="text-xl font-bold text-[#212121]">
                    Modo de uso
                  </h2>
                  <ol className="mt-4 space-y-2 text-sm text-gray-700 list-decimal pl-5">
                    {fitnessContent.usage.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              </section>

              <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                {fitnessContent.layoutType === "performance" && (
                  <div className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                    <h2 className="text-xl font-bold text-[#212121]">
                      Tabela nutricional / tecnica
                    </h2>
                    <div className="mt-4 overflow-hidden rounded-xl border border-[#EEEEEE]">
                      <table className="w-full text-sm">
                        <thead className="bg-[#F8F8F8]">
                          <tr>
                            <th className="px-4 py-3 text-left text-gray-600">
                              Componente
                            </th>
                            <th className="px-4 py-3 text-right text-gray-600">
                              Valor
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {fitnessContent.nutritionTable.map((row) => (
                            <tr
                              key={row.label}
                              className="border-t border-[#EEEEEE]"
                            >
                              <td className="px-4 py-3 text-[#212121]">
                                {row.label}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-[#212121]">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {fitnessContent.layoutType === "simplified" && (
                  <div className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                    <h2 className="text-xl font-bold text-[#212121]">
                      Especificacoes tecnicas
                    </h2>
                    <div className="mt-4 space-y-4">
                      {fitnessContent.nutritionTable.map((row) => (
                        <div
                          key={row.label}
                          className="flex justify-between border-b border-[#EEEEEE] pb-2 last:border-0"
                        >
                          <span className="text-sm text-gray-600">
                            {row.label}
                          </span>
                          <span className="text-sm font-semibold text-[#212121]">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                    <h2 className="text-xl font-bold text-[#212121]">
                      Certificacoes
                    </h2>
                    <ul className="mt-4 space-y-2 text-sm text-gray-700">
                      {fitnessContent.certifications.map((certification) => (
                        <li
                          key={certification}
                          className="flex items-center gap-2"
                        >
                          <ShieldCheck className="h-4 w-4 text-[#FFC107]" />
                          {certification}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                    <h2 className="text-xl font-bold text-[#212121]">
                      Prazo de entrega
                    </h2>
                    <p className="mt-3 flex items-start gap-2 text-sm text-gray-700">
                      <Truck className="h-4 w-4 text-[#212121]" />
                      {fitnessContent.deliveryEta}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                <h2 className="text-xl font-bold text-[#212121]">FAQ</h2>
                <div className="mt-4 space-y-3">
                  {fitnessContent.faqs.map((faq, index) => {
                    const isOpen = openFaqIndex === index;
                    return (
                      <div
                        key={faq.question}
                        className="rounded-xl border border-[#EEEEEE]"
                      >
                        <button
                          className="flex w-full items-center justify-between px-4 py-3 text-left"
                          onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        >
                          <span className="text-sm font-semibold text-[#212121]">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                          />
                        </button>
                        {isOpen && (
                          <p className="px-4 pb-4 text-sm text-gray-600">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-[#EEEEEE] bg-white p-6">
                <h2 className="text-xl font-bold text-[#212121]">
                  Comparacao com produtos similares
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  {comparableProducts.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#EEEEEE] p-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-40 w-full rounded-lg object-cover"
                      />
                      <h3 className="mt-3 text-sm font-semibold text-[#212121] line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">{item.brand}</p>
                      <div className="mt-2 text-sm font-bold text-[#212121]">
                        R$ {item.price.toFixed(2)}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => handleAddToCart(item)}
                        >
                          Adicionar
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/produtos/${item.id}`}>Ver</Link>
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
