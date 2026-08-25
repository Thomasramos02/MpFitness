"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  PencilLine,
  AlertCircle,
  ImageIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  fetchAllProducts,
  fetchCategories,
  deleteProduct,
  type ProdutoDTO,
} from "@/services/admin-products-service";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { extractPublicIdFromStoredImage } from "@/lib/image-validation";
import { useProductImageDeletion } from "@/hooks/useImageDeletion";
import {
  DEFAULT_PRODUCT_IMAGE,
  resolveProductImage as resolveCatalogProductImage,
} from "@/lib/product-mappers";

interface AdminProductsListProps {
  onEdit?: (product: ProdutoDTO) => void;
  onCreateNew?: () => void;
}

function resolveProductImage(image?: string | null) {
  return resolveCatalogProductImage(image);
}

function formatPrice(price: number | string) {
  const num = typeof price === "string" ? Number(price) : price;

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
}

export function AdminProductsList({
  onEdit,
  onCreateNew,
}: AdminProductsListProps) {
  const { token } = useAuth();
  const { toastError } = useSonnerToast();
  const [products, setProducts] = useState<ProdutoDTO[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);

  // Hook para deleção de imagem
  const { deleteImage: deleteProductImage } = useProductImageDeletion({
    onSuccess: () => {
      // Remover imagem do produto na lista local
      if (deletingImageId !== null) {
        setProducts((current) =>
          current.map((product) =>
            product.id === deletingImageId
              ? { ...product, img: null }
              : product,
          ),
        );
      }
      setDeletingImageId(null);
    },
    onError: (error) => {
      setError(error);
      setDeletingImageId(null);
    },
  });

  const loadData = async () => {
    if (!token) {
      setProducts([]);
      setCategories([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const [prods, cats] = await Promise.all([
        fetchAllProducts(token),
        fetchCategories(token),
      ]);

      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar produtos",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [token]);

  const filteredProducts = useMemo(() => {
    let filtered = products;

    if (searchQuery.trim()) {
      const normalizedQuery = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.nome.toLowerCase().includes(normalizedQuery) ||
          product.descricao?.toLowerCase().includes(normalizedQuery),
      );
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter(
        (product) => product.categoria === categoryFilter,
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((product) => product.status === statusFilter);
    }

    return filtered;
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const handleDelete = async (id: number) => {
    if (!token) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteProduct(id, token);
      setProducts((current) => current.filter((product) => product.id !== id));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao deletar produto";
      setError(message);

      if (
        message.includes("pedido_produtos") ||
        message.includes("chave estrangeira") ||
        message.includes("DataIntegrityViolationException")
      ) {
        toastError(
          "Não foi possível excluir o produto",
          "Existem pedidos vinculados a este produto. Inative-o se quiser mantê-lo fora da loja.",
        );
      } else {
        toastError(
          "Erro ao excluir produto",
          "Não foi possível excluir este produto no momento.",
        );
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteImage = async (
    produtoId: number,
    imagemJson: string | null | undefined,
  ) => {
    const publicId = extractPublicIdFromStoredImage(imagemJson);
    if (!publicId) {
      setError("Não foi possível identificar a imagem para deletar.");
      return;
    }

    try {
      setDeletingImageId(produtoId);
      await deleteProductImage(produtoId.toString(), publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao deletar imagem");
      setDeletingImageId(null);
    }
  };

  if (error) {
    return (
      <Card className="border-red-200 bg-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-3 text-red-700">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5" />
              {error}
            </div>
            <Button variant="outline" onClick={loadData}>
              Tentar novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Buscar produto..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="border-amber-200 bg-white text-black"
        />

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full border-amber-200 bg-white text-black sm:w-48">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent className="border-amber-200 bg-white">
            <SelectItem value="all">Todas as categorias</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full border-amber-200 bg-white text-black sm:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="border-amber-200 bg-white">
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="ATIVO">Ativo</SelectItem>
            <SelectItem value="INATIVO">Inativo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-lg border border-amber-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-amber-200 bg-amber-50">
              <tr className="text-left text-black uppercase tracking-wider">
                <th className="px-6 py-3 text-xs font-bold">Imagem</th>
                <th className="px-6 py-3 text-xs font-bold">Nome</th>
                <th className="px-6 py-3 text-xs font-bold">Categoria</th>
                <th className="px-6 py-3 text-xs font-bold">Preço</th>
                <th className="px-6 py-3 text-xs font-bold">Estoque</th>
                <th className="px-6 py-3 text-xs font-bold">Tipo</th>
                <th className="px-6 py-3 text-xs font-bold">É Combo?</th>
                <th className="px-6 py-3 text-xs font-bold">Oferta</th>
                <th className="px-6 py-3 text-xs font-bold">Status</th>
                <th className="px-6 py-3 text-right text-xs font-bold">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100 text-black">
              {isLoading &&
                Array.from({ length: 5 }).map((_, index) => (
                  <tr
                    key={`skeleton-${index}`}
                    className="transition-colors hover:bg-amber-50/60"
                  >
                    <td className="px-6 py-4">
                      <div className="h-14 w-14 animate-pulse rounded bg-amber-50" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-48 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-16 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-12 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-12 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-14 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
                    </td>
                    <td className="px-6 py-4" />
                  </tr>
                ))}

              {!isLoading &&
                filteredProducts.map((produto) => {
                  const hasPromotion =
                    produto.emOferta &&
                    typeof produto.valorPromocional === "number" &&
                    produto.valorPromocional > 0 &&
                    produto.valorPromocional < produto.valor;

                  return (
                    <tr
                      key={produto.id}
                      className="transition-colors hover:bg-amber-50/60 align-top"
                    >
                      <td className="px-6 py-4">
                        <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-md border border-amber-200 bg-white shadow-sm">
                          {produto.img ? (
                            <>
                              <img
                                src={resolveProductImage(produto.img)}
                                alt={produto.nome}
                                className="h-full w-full object-cover"
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.src =
                                    DEFAULT_PRODUCT_IMAGE;
                                }}
                              />
                              {/* Botão para deletar imagem */}
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <button
                                    className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white opacity-0 transition-opacity hover:bg-red-600 group-hover:opacity-100"
                                    aria-label="Remover imagem"
                                    title="Remover imagem"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Remover imagem
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Tem certeza que quer remover a imagem do
                                      produto {produto.nome}? Isso não deletará
                                      o produto, apenas a imagem.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancelar
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleDeleteImage(
                                          produto.id,
                                          produto.img,
                                        )
                                      }
                                      disabled={deletingImageId === produto.id}
                                    >
                                      {deletingImageId === produto.id
                                        ? "Removendo..."
                                        : "Remover"}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </>
                          ) : (
                            <ImageIcon className="h-5 w-5 text-black/30" />
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-bold text-black">{produto.nome}</p>
                        <p className="line-clamp-2 max-w-70 text-xs text-black/70 mt-0.5">
                          {produto.descricao ||
                            "Produto sem descricao cadastrada."}
                        </p>
                        {produto.tipoProduto === "COMBO" &&
                          produto.itensCombo.length > 0 && (
                            <p className="mt-1 line-clamp-1 max-w-70 text-xs font-semibold text-amber-700">
                              Combo:{" "}
                              {produto.itensCombo
                                .map((item) => item.nome || `#${item.id}`)
                                .join(", ")}
                            </p>
                          )}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black border border-amber-100">
                          {produto.categoria}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-black">
                            {formatPrice(produto.precoEfetivo)}
                          </p>
                          {hasPromotion && (
                            <p className="text-[10px] text-black/40 line-through">
                              {formatPrice(produto.valor)}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-md px-2 py-1 text-xs font-bold ${
                            produto.quantidade > 0
                              ? "bg-amber-100 text-amber-900"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {produto.quantidade}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs font-medium uppercase text-black/70">
                        {produto.tipoProduto === "COMBO" ? "Combo" : "Único"}
                      </td>

                      <td className="px-6 py-4 text-xs font-medium text-black/70">
                        {produto.tipoProduto === "COMBO" ? "Sim" : "Não"}
                      </td>

                      <td className="px-6 py-4 text-xs font-medium text-black/70">
                        {produto.emOferta ? "Sim" : "Não"}
                      </td>

                      <td className="px-6 py-4 text-xs font-medium">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                            produto.status === "ATIVO"
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "bg-amber-50 text-black border border-amber-100"
                          }`}
                        >
                          {produto.status === "ATIVO" ? "Ativo" : "Inativo"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEdit?.(produto)}
                            className="border-amber-200 text-black hover:bg-amber-50 py-1 h-8"
                            aria-label="Editar"
                            title="Editar"
                          >
                            <PencilLine className="h-4 w-4" />
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="bg-red-600 hover:bg-red-700 py-1 h-8"
                                aria-label="Excluir"
                                title="Excluir"
                                disabled={deletingId === produto.id}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Excluir produto
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acao nao pode ser desfeita. O produto{" "}
                                  {produto.nome} sera removido.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(produto.id)}
                                  disabled={deletingId === produto.id}
                                >
                                  {deletingId === produto.id
                                    ? "Excluindo..."
                                    : "Excluir"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {!isLoading && filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-8 text-center text-black/60"
                  >
                    Nenhum produto encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
