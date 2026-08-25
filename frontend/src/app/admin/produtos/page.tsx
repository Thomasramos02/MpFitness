"use client";

import { useEffect, useState } from "react";
import { Package, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import { AdminProductsList } from "@/components/admin/products/admin-products-list";
import { ProductFormModal } from "@/components/admin/products/product-form-modal";

import {
  fetchAllProducts,
  createProduct,
  updateProduct,
  type ProdutoDTO,
} from "@/services/admin-products-service";

export default function AdminProductsPage() {
  const { token } = useAuth();
  const { toastSuccess, toastError } = useSonnerToast();

  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProdutoDTO | null>(null);

  const [comboProducts, setComboProducts] = useState<ProdutoDTO[]>([]);
  const [, setIsLoadingCombo] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        setIsLoadingCombo(true);
        const data = await fetchAllProducts(token);
        setComboProducts(data);
      } catch (e) {
        toastError("Erro", "Não foi possível carregar produtos");
      } finally {
        setIsLoadingCombo(false);
      }
    };

    load();
  }, [token, refreshKey]);

  const openCreate = () => {
    setEditingProduct(null);
    setIsOpen(true);
  };

  const openEdit = (product: ProdutoDTO) => {
    setEditingProduct(product);
    setIsOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6 text-black">
      {/* CARDS */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-amber-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <Package className="h-6 w-6 text-amber-700 opacity-25" />
            <div>
              <p className="text-xs font-medium uppercase text-black/60">
                Cadastro integrado
              </p>
              <p className="text-xl font-bold text-black">Backend ativo</p>
            </div>
          </div>
        </div>
      </div>

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-black">Produtos</h1>
          <p className="mt-1 text-black/70">
            Gerencie e visualize todos os produtos cadastrados
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="bg-amber-400 font-medium text-black hover:bg-amber-500"
        >
          <Plus className="mr-2 h-4 w-4" />
          Novo produto
        </Button>
      </div>

      {/* LISTA */}
      <AdminProductsList
        key={refreshKey}
        onCreateNew={openCreate}
        onEdit={openEdit}
      />

      {/* MODAL */}
      <ProductFormModal
        open={isOpen}
        onClose={closeModal}
        initialData={editingProduct}
        comboProducts={comboProducts}
        onSave={async (data) => {
          if (!token) return;

          try {
            setIsSaving(true);

            if (editingProduct) {
              await updateProduct(editingProduct.id, data, token);
              toastSuccess(
                "Produto atualizado",
                "Alterações salvas com sucesso",
              );
            } else {
              await createProduct(data, token);
              toastSuccess("Produto criado", "Novo produto cadastrado");
            }

            setRefreshKey((k) => k + 1);
            closeModal();
          } catch (error) {
            toastError(
              "Erro ao salvar",
              error instanceof Error
                ? error.message
                : "Não foi possível salvar o produto",
            );
          } finally {
            setIsSaving(false);
          }
        }}
      />
    </div>
  );
}
