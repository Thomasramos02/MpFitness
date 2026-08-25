"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, X, Package } from "lucide-react";
import { ModalBase } from "@/components/ui/modal-base";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { resolveProductImage } from "@/lib/product-mappers";
import { serializeImageData } from "@/lib/image-validation";
import { useProductImageUpload } from "@/hooks/useImageUpload";
import {
  PRODUCT_CATEGORIES,
  getProductCategoryValue,
} from "@/lib/product-categories";
import type {
  ProdutoDTO,
  CriarProdutoRequest,
} from "@/services/admin-products-service";

type ProductFormState = {
  nome: string;
  descricao: string;
  valor: string;
  valorPromocional: string;
  quantidade: string;
  tamanho: string;
  tipoProduto: "UNICO" | "COMBO";
  emOferta: boolean;
  itensCombo: number[];
  categoria: string;
  img: string | null;
  imageRemoved: boolean;
  status: "ATIVO" | "INATIVO";
  visualizacoes: number;
};

const emptyForm: ProductFormState = {
  nome: "",
  descricao: "",
  valor: "",
  valorPromocional: "",
  quantidade: "",
  tamanho: "",
  tipoProduto: "UNICO",
  emOferta: false,
  itensCombo: [],
  categoria: "Geral",
  img: null,
  imageRemoved: false,
  status: "ATIVO",
  visualizacoes: 0,
};

function mapProductToForm(p?: ProdutoDTO | null): ProductFormState {
  if (!p) return emptyForm;

  return {
    nome: p.nome,
    descricao: p.descricao ?? "",
    valor: String(p.valor),
    valorPromocional: String(p.valorPromocional ?? ""),
    quantidade: String(p.quantidade),
    tamanho: p.tamanho ?? "",
    tipoProduto: p.tipoProduto,
    emOferta: p.emOferta,
    itensCombo: p.itensCombo.map((i) => i.id),
    categoria: getProductCategoryValue(p.categoria),
    status: p.status,
    visualizacoes: p.visualizacoes,
    img: p.img ?? null,
    imageRemoved: false,
  };
}

type Props = {
  open: boolean;
  onClose: () => void;
  initialData?: ProdutoDTO | null;
  comboProducts: ProdutoDTO[];
  onSave: (data: CriarProdutoRequest) => Promise<void>;
};

export function ProductFormModal({
  open,
  onClose,
  initialData,
  comboProducts,
  onSave,
}: Props) {
  const { token } = useAuth();
  const [formData, setFormData] = useState<ProductFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [initialPreview, setInitialPreview] = useState<string | null>(null);

  const {
    isUploading: isUploadingImage,
    error: uploadError,
    preview,
    result: uploadResult,
    uploadFile,
    reset: resetImageUpload,
  } = useProductImageUpload({
    productId: initialData?.id?.toString(),
    authToken: token ?? undefined,
    onSuccess: (result) => {
      // Store the serialized image data in form state
      const storedValue = serializeImageData({
        url: result.url,
        publicId: result.publicId,
      });
      setFormData((prev) => ({
        ...prev,
        img: storedValue,
        imageRemoved: false,
      }));
    },
    onError: (error) => {
      setErrors((current) => ({
        ...current,
        img: error,
      }));
    },
  });

  useEffect(() => {
    if (open) {
      const mapped = mapProductToForm(initialData);
      setFormData(mapped);
      setErrors({});
      resetImageUpload();
      // Load initial preview if editing
      if (initialData) {
        setInitialPreview(resolveProductImage(initialData.img));
      } else {
        setInitialPreview(null);
      }
    }
  }, [open, initialData, resetImageUpload]);

  const isEditMode = !!initialData;
  const isComboMode = formData.tipoProduto === "COMBO";

  const comboOptions = useMemo(() => {
    return comboProducts.filter((p) => p.id !== initialData?.id);
  }, [comboProducts, initialData]);

  const selectedComboProducts = useMemo(() => {
    return comboOptions.filter((p) => formData.itensCombo.includes(p.id));
  }, [comboOptions, formData.itensCombo]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    } else if (formData.nome.length > 150) {
      newErrors.nome = "Nome não pode exceder 150 caracteres";
    }

    if (!formData.valor || Number(formData.valor) <= 0) {
      newErrors.valor = "Preço deve ser maior que 0";
    }

    if (!formData.quantidade || Number(formData.quantidade) < 0) {
      newErrors.quantidade = "Quantidade não pode ser negativa";
    }

    if (formData.descricao.length > 500) {
      newErrors.descricao = "Descrição não pode exceder 500 caracteres";
    }

    if (formData.tamanho && formData.tamanho.length > 100) {
      newErrors.tamanho = "Tamanho não pode exceder 100 caracteres";
    }

    if (isComboMode && !isEditMode && formData.itensCombo.length === 0) {
      newErrors.itensCombo = "Selecione pelo menos um produto para o combo";
    }

    if (
      formData.emOferta &&
      (!formData.valorPromocional || Number(formData.valorPromocional) <= 0)
    ) {
      newErrors.valorPromocional =
        "Valor promocional é obrigatório para ofertas";
    }

    if (
      formData.emOferta &&
      Number(formData.valorPromocional) >= Number(formData.valor)
    ) {
      newErrors.valorPromocional =
        "Valor promocional deve ser menor que o preço original";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const payload: CriarProdutoRequest = {
      nome: formData.nome.trim(),
      descricao: formData.descricao.trim(),
      valor: Number(formData.valor),
      valorPromocional: formData.valorPromocional
        ? Number(formData.valorPromocional)
        : undefined,
      quantidade: Number(formData.quantidade),
      tamanho: formData.tamanho?.trim() || undefined,
      tipoProduto: formData.tipoProduto,
      categoria: formData.categoria,
      emOferta: formData.emOferta,
      status: formData.status,
      img: formData.imageRemoved ? "" : (formData.img ?? undefined),
      itensCombo:
        formData.tipoProduto === "COMBO"
          ? formData.itensCombo.map((id) => ({ id }))
          : undefined,
    };

    try {
      if (isUploadingImage) {
        setErrors((current) => ({
          ...current,
          img: "Aguarde o envio da imagem terminar antes de salvar.",
        }));
        return;
      }

      setLoading(true);
      await onSave(payload);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = async (file: File | null) => {
    if (!file) return;

    // In create mode, we need to save the product first to get an ID
    if (!isEditMode) {
      setErrors((current) => ({
        ...current,
        img: "Salve o produto primeiro antes de fazer upload de imagem",
      }));
      return;
    }

    // Clear any previous image errors
    setErrors((current) => {
      const { img, ...rest } = current;
      return rest;
    });
    
    // Use the hook to upload
    await uploadFile(file);
  };

  const removeImage = () => {
    setFormData((prev) => ({
      ...prev,
      img: null,
      imageRemoved: true,
    }));
    resetImageUpload();
  };

  const toggleComboProduct = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      itensCombo: prev.itensCombo.includes(id)
        ? prev.itensCombo.filter((i) => i !== id)
        : [...prev.itensCombo, id],
    }));
  };

  const clearComboSelection = () => {
    setFormData((prev) => ({ ...prev, itensCombo: [] }));
    setErrors((prev) => {
      const { itensCombo, ...rest } = prev;
      return rest;
    });
  };

  const handleProductTypeChange = (type: "UNICO" | "COMBO") => {
    setFormData((prev) => ({
      ...prev,
      tipoProduto: type,
      itensCombo: type === "UNICO" ? [] : prev.itensCombo,
    }));
    setErrors((prev) => {
      const { itensCombo, ...rest } = prev;
      return rest;
    });
  };

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={isEditMode ? "Editar Produto" : "Novo Produto"}
      description={
        isEditMode
          ? "Atualize os dados, o preço, a quantidade e a imagem do produto."
          : "Preencha os dados do produto antes de enviar a imagem."
      }
      preventClose={loading || isUploadingImage}
      loading={loading}
      maxWidth="max-w-2xl"
      contentClassName="space-y-6 p-6"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading || isUploadingImage}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || isUploadingImage}
            className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold"
          >
            {loading
              ? "Salvando..."
              : isUploadingImage
                ? "Enviando imagem..."
                : isEditMode
                  ? "Atualizar"
                  : "Criar"}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: IMAGE */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <Package className="h-4 w-4" /> Imagem do Produto
          </legend>

          <div className="flex gap-4 items-start">
            <div className="flex-1 space-y-2">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  void handleImageSelect(e.target.files?.[0] ?? null)
                }
                className="cursor-pointer"
                disabled={loading || isUploadingImage}
              />
              <p className="text-xs text-gray-500">
                Formatos suportados: JPG, PNG, WebP (máx 5MB)
              </p>

              {errors.img && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> {errors.img}
                </p>
              )}
            </div>

            {(preview || initialPreview) && (
              <div className="relative">
                <img
                  src={preview || initialPreview || ""}
                  alt="Preview"
                  className="h-20 w-20 rounded-lg object-cover border border-gray-200"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </fieldset>

        {/* SECTION 2: NAME & PRICE */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <fieldset className="space-y-2">
            <Label htmlFor="nome" className="text-sm font-medium text-gray-700">
              Nome <span className="text-red-500">*</span>
            </Label>
            <Input
              id="nome"
              value={formData.nome}
              onChange={(e) =>
                setFormData({ ...formData, nome: e.target.value })
              }
              placeholder="Nome do produto"
              className={errors.nome ? "border-red-500" : ""}
            />
            {errors.nome && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.nome}
              </p>
            )}
          </fieldset>

          <fieldset className="space-y-2">
            <Label
              htmlFor="valor"
              className="text-sm font-medium text-gray-700"
            >
              Preço <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-gray-500">R$</span>
              <Input
                id="valor"
                type="number"
                step="0.01"
                min="0"
                value={formData.valor}
                onChange={(e) =>
                  setFormData({ ...formData, valor: e.target.value })
                }
                className={`pl-8 ${errors.valor ? "border-red-500" : ""}`}
                placeholder="0,00"
              />
            </div>
            {errors.valor && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.valor}
              </p>
            )}
          </fieldset>
        </div>

        {/* SECTION 3: DESCRIPTION */}
        <fieldset className="space-y-2">
          <Label
            htmlFor="descricao"
            className="text-sm font-medium text-gray-700"
          >
            Descrição
          </Label>
          <textarea
            id="descricao"
            value={formData.descricao}
            onChange={(e) =>
              setFormData({ ...formData, descricao: e.target.value })
            }
            placeholder="Descrição detalhada do produto"
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {formData.descricao.length}/500 caracteres
            </span>
            {errors.descricao && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.descricao}
              </p>
            )}
          </div>
        </fieldset>

        {/* SECTION 4: CATEGORY & STOCK */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <fieldset className="space-y-2">
            <Label
              htmlFor="categoria"
              className="text-sm font-medium text-gray-700"
            >
              Categoria <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.categoria}
              onValueChange={(value) =>
                setFormData({ ...formData, categoria: value })
              }
            >
              <SelectTrigger id="categoria">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRODUCT_CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </fieldset>

          <fieldset className="space-y-2">
            <Label
              htmlFor="quantidade"
              className="text-sm font-medium text-gray-700"
            >
              Quantidade em Estoque <span className="text-red-500">*</span>
            </Label>
            <Input
              id="quantidade"
              type="number"
              min="0"
              value={formData.quantidade}
              onChange={(e) =>
                setFormData({ ...formData, quantidade: e.target.value })
              }
              className={errors.quantidade ? "border-red-500" : ""}
              placeholder="0"
            />
            {errors.quantidade && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.quantidade}
              </p>
            )}
          </fieldset>
        </div>

        {/* SECTION 5: SIZE & STATUS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <fieldset className="space-y-2">
            <Label
              htmlFor="tamanho"
              className="text-sm font-medium text-gray-700"
            >
              Tamanho
            </Label>
            <Input
              id="tamanho"
              value={formData.tamanho}
              onChange={(e) =>
                setFormData({ ...formData, tamanho: e.target.value })
              }
              placeholder="Ex: 500g, M, P"
              className={errors.tamanho ? "border-red-500" : ""}
            />
            {errors.tamanho && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.tamanho}
              </p>
            )}
          </fieldset>

          <fieldset className="space-y-2">
            <Label
              htmlFor="status"
              className="text-sm font-medium text-gray-700"
            >
              Status
            </Label>
            <Select
              value={formData.status}
              onValueChange={(value: "ATIVO" | "INATIVO") =>
                setFormData({ ...formData, status: value })
              }
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ATIVO">Ativo</SelectItem>
                <SelectItem value="INATIVO">Inativo</SelectItem>
              </SelectContent>
            </Select>
          </fieldset>
        </div>

        {/* SECTION 6: PRODUCT TYPE */}
        <fieldset className="space-y-3 rounded-lg border-2 border-yellow-200 bg-yellow-50/50 p-4">
          <legend className="text-sm font-semibold text-gray-800">
            Tipo de Produto <span className="text-red-500">*</span>
          </legend>

          <Select
            value={formData.tipoProduto}
            onValueChange={handleProductTypeChange}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="UNICO">Produto Único</SelectItem>
              <SelectItem value="COMBO">Combo</SelectItem>
            </SelectContent>
          </Select>

          <div
            className={`px-3 py-2 rounded-md text-sm font-medium ${
              isComboMode
                ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                : "bg-gray-50 text-gray-700 border border-gray-200"
            }`}
          >
            {isComboMode ? "Combo selecionado" : "Produto único selecionado"}
          </div>
        </fieldset>

        {/* SECTION 7: COMBO ITEMS */}
        {isComboMode && (
          <fieldset className="space-y-3 rounded-lg border-2 border-yellow-200 bg-yellow-50/30 p-4">
            <legend className="text-sm font-semibold text-gray-800">
              Produtos do Combo{" "}
              {!isEditMode && <span className="text-red-500">*</span>}
            </legend>

            {selectedComboProducts.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2">
                {selectedComboProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-md bg-gray-50 p-2.5 border border-gray-200"
                  >
                    <img
                      src={resolveProductImage(product.img)}
                      alt={product.nome}
                      className="h-10 w-10 rounded-md object-cover border border-gray-200"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {product.nome}
                      </p>
                      <p className="text-xs text-gray-500">
                        R$ {Number(product.valor).toFixed(2)}
                      </p>
                    </div>
                    {!isEditMode && (
                      <button
                        type="button"
                        onClick={() => toggleComboProduct(product.id)}
                        className="ml-2 text-gray-400 hover:text-gray-600"
                        title="Remover"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-500">
              {isEditMode
                ? "Você pode editar os produtos do combo abaixo"
                : "Selecione os produtos que farão parte deste combo"}
            </p>

            <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2">
              {comboOptions.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">
                  Nenhum produto disponível
                </p>
              ) : (
                comboOptions.map((product) => {
                  const isSelected = formData.itensCombo.includes(product.id);
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => toggleComboProduct(product.id)}
                      className={`w-full flex items-center gap-3 rounded-md p-2.5 text-left transition-all ${
                        isSelected
                          ? "bg-yellow-50 ring-1 ring-yellow-400"
                          : "bg-white hover:bg-gray-50"
                      }`}
                    >
                      <img
                        src={resolveProductImage(product.img)}
                        alt={product.nome}
                        className="h-10 w-10 rounded-md object-cover border border-gray-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {product.nome}
                        </p>
                        <p className="text-xs text-gray-500">
                          R$ {Number(product.valor).toFixed(2)}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="h-4 w-4 rounded border-gray-300 accent-yellow-500"
                      />
                    </button>
                  );
                })
              )}
            </div>

            {formData.itensCombo.length > 0 && (
              <div className="flex items-center justify-between rounded-md bg-white px-3 py-2 border border-gray-300">
                <span className="text-sm text-gray-700">
                  {formData.itensCombo.length} produto(s) selecionado(s)
                </span>
                <button
                  type="button"
                  onClick={clearComboSelection}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Limpar
                </button>
              </div>
            )}

            {errors.itensCombo && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.itensCombo}
              </p>
            )}
          </fieldset>
        )}

        {/* SECTION 8: PROMOTIONAL OFFER */}
        <fieldset className="space-y-3 rounded-lg border border-gray-200 bg-gray-50/50 p-4">
          <legend className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.emOferta}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  emOferta: e.target.checked,
                  valorPromocional: e.target.checked
                    ? formData.valorPromocional
                    : "",
                });
              }}
              className="h-4 w-4 rounded border-gray-300 accent-yellow-500"
            />
            <span>Produto em Oferta</span>
          </legend>

          {formData.emOferta && (
            <div className="space-y-3 pl-7">
              {formData.valor && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500">De:</span>
                  <span className="text-gray-400 line-through">
                    R$ {Number(formData.valor).toFixed(2)}
                  </span>
                </div>
              )}

              <div className="space-y-2">
                <Label
                  htmlFor="valorPromocional"
                  className="text-sm font-medium text-gray-700"
                >
                  Valor Promocional <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500">
                    R$
                  </span>
                  <Input
                    id="valorPromocional"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.valorPromocional}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        valorPromocional: e.target.value,
                      })
                    }
                    className={`pl-8 border-yellow-200 focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 ${
                      errors.valorPromocional ? "border-red-500" : ""
                    }`}
                    placeholder="0,00"
                  />
                </div>

                {errors.valorPromocional && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />{" "}
                    {errors.valorPromocional}
                  </p>
                )}

                {formData.valor &&
                  formData.valorPromocional &&
                  Number(formData.valorPromocional) <
                    Number(formData.valor) && (
                    <div className="rounded-md bg-yellow-50 px-3 py-2">
                      <p className="text-xs font-medium text-yellow-700">
                        Economia de R${" "}
                        {(
                          Number(formData.valor) -
                          Number(formData.valorPromocional)
                        ).toFixed(2)}{" "}
                        (
                        {Math.round(
                          (1 -
                            Number(formData.valorPromocional) /
                              Number(formData.valor)) *
                            100,
                        )}
                        % OFF)
                      </p>
                    </div>
                  )}
              </div>
            </div>
          )}
        </fieldset>

        {/* SECTION 9: READ-ONLY INFO (Edit Mode) */}
        {isEditMode && (
          <div className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600 border border-gray-200">
            <p>
              <span className="font-medium">Visualizações:</span>{" "}
              {formData.visualizacoes}
            </p>
          </div>
        )}
      </form>
    </ModalBase>
  );
}

