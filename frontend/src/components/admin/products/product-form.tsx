"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { resolveProductImage } from "@/lib/product-mappers";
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
  imgFile: File | null;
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
  imgFile: null,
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
    imgFile: null,
  };
}

type Props = {
  initialData?: ProdutoDTO | null;
  comboProducts: ProdutoDTO[];
  loading?: boolean;
  onSubmit: (data: CriarProdutoRequest, file?: File | null) => Promise<void>;
};

export function ProductForm({
  initialData,
  comboProducts,
  loading,
  onSubmit,
}: Props) {
  const [formData, setFormData] = useState<ProductFormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    setFormData(mapProductToForm(initialData));
  }, [initialData]);

  const comboOptions = useMemo(() => {
    return comboProducts.filter((p) => p.id !== initialData?.id);
  }, [comboProducts, initialData]);

  const toggleCombo = (id: number) => {
    setFormData((c) => ({
      ...c,
      itensCombo: c.itensCombo.includes(id)
        ? c.itensCombo.filter((i) => i !== id)
        : [...c.itensCombo, id],
    }));
  };

  const handleImage = (file: File | null) => {
    if (!file) return;
    setFormData((c) => ({ ...c, imgFile: file }));
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: CriarProdutoRequest = {
      nome: formData.nome,
      descricao: formData.descricao,
      valor: Number(formData.valor),
      valorPromocional: formData.valorPromocional
        ? Number(formData.valorPromocional)
        : undefined,
      quantidade: Number(formData.quantidade),
      tamanho: formData.tamanho || undefined,
      tipoProduto: formData.tipoProduto,
      categoria: formData.categoria,
      emOferta: formData.emOferta,
      status: formData.status,
      itensCombo:
        formData.tipoProduto === "COMBO"
          ? formData.itensCombo.map((id) => ({ id }))
          : undefined,
    };

    if (!payload.nome || Number.isNaN(payload.valor)) {
      setError("Preencha os campos obrigatórios");
      return;
    }

    try {
      setError(null);
      await onSubmit(payload, formData.imgFile);
    } catch {
      setError("Erro ao salvar produto");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-600 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* TIPO DE PRODUTO - DESTACADO */}
      <div className="space-y-3 rounded-lg border-2 border-yellow-200 bg-yellow-50/50 p-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-800">
            Tipo de Produto *
          </Label>
          <p className="text-xs text-gray-500">
            Escolha se é um produto único ou um combo com vários itens
          </p>
          <Select
            value={formData.tipoProduto}
            onValueChange={(v: "UNICO" | "COMBO") =>
              setFormData({
                ...formData,
                tipoProduto: v,
                itensCombo: v === "UNICO" ? [] : formData.itensCombo,
              })
            }
          >
            <SelectTrigger className="w-full bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="UNICO">🛍️ Produto Único</SelectItem>
              <SelectItem value="COMBO">🎁 Combo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* INDICADOR DO TIPO SELECIONADO */}
        <div className="flex items-center gap-2 rounded-md bg-white px-3 py-2">
          <span className="text-sm font-medium">
            {formData.tipoProduto === "COMBO" ? (
              <span className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-xs">
                  🎁
                </span>
                <span className="text-purple-700">Combo selecionado</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs">
                  🛍️
                </span>
                <span className="text-blue-700">Produto único</span>
              </span>
            )}
          </span>
        </div>
      </div>

      {/* NOME */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-gray-700">Nome *</Label>
        <Input
          value={formData.nome}
          onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
          placeholder="Nome do produto"
          className="w-full"
        />
      </div>

      {/* DESCRIÇÃO */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-gray-700">Descrição</Label>
        <Input
          value={formData.descricao}
          onChange={(e) =>
            setFormData({ ...formData, descricao: e.target.value })
          }
          placeholder="Descrição do produto"
          className="w-full"
        />
      </div>

      {/* PREÇO PADRÃO */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-gray-700">Preço *</Label>
        <Input
          type="number"
          step="0.01"
          value={formData.valor}
          onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
          placeholder="0,00"
          className="w-full"
        />
      </div>

      {/* ESTOQUE + TAMANHO */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-gray-700">
            Quantidade *
          </Label>
          <Input
            type="number"
            value={formData.quantidade}
            onChange={(e) =>
              setFormData({ ...formData, quantidade: e.target.value })
            }
            placeholder="0"
            className="w-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-gray-700">Tamanho</Label>
          <Input
            value={formData.tamanho}
            onChange={(e) =>
              setFormData({ ...formData, tamanho: e.target.value })
            }
            placeholder="Ex: 500g"
            className="w-full"
          />
        </div>
      </div>

      {/* STATUS */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-gray-700">Status</Label>
        <Select
          value={formData.status}
          onValueChange={(v: "ATIVO" | "INATIVO") =>
            setFormData({ ...formData, status: v })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ATIVO">✅ Ativo</SelectItem>
            <SelectItem value="INATIVO">❌ Inativo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* CATEGORIA */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-gray-700">Categoria</Label>
        <Select
          value={formData.categoria}
          onValueChange={(value) =>
            setFormData({ ...formData, categoria: value })
          }
        >
          <SelectTrigger className="w-full">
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
      </div>

      {/* OFERTA + VALOR PROMOCIONAL */}
      <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50/50 p-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.emOferta}
            onChange={(e) =>
              setFormData({
                ...formData,
                emOferta: e.target.checked,
                valorPromocional: e.target.checked
                  ? formData.valorPromocional
                  : "",
              })
            }
            className="h-4 w-4 rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
          />
          <span className="text-sm font-medium text-gray-700">
            Produto em oferta
          </span>
        </label>

        {formData.emOferta && (
          <div className="space-y-3 pl-7">
            {formData.valor && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">De:</span>
                <span className="text-sm text-gray-400 line-through">
                  R$ {Number(formData.valor).toFixed(2)}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">
                Valor Promocional *
              </Label>
              <Input
                type="number"
                step="0.01"
                value={formData.valorPromocional}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    valorPromocional: e.target.value,
                  })
                }
                placeholder="Valor com desconto"
                className="w-full border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400"
              />
              {formData.valor && formData.valorPromocional && (
                <div className="rounded-md bg-green-50 px-3 py-2">
                  <p className="text-xs font-medium text-green-700">
                    Economia de R${" "}
                    {(
                      Number(formData.valor) - Number(formData.valorPromocional)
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
      </div>

      {/* UPLOAD IMAGEM */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-gray-700">
          Imagem do Produto
        </Label>
        <Input
          type="file"
          accept="image/*"
          onChange={(e) => handleImage(e.target.files?.[0] ?? null)}
          className="w-full"
        />
        {preview && (
          <div className="relative mt-2 inline-block">
            <img
              src={preview}
              alt="Preview"
              className="h-24 w-24 rounded-lg object-cover border border-gray-200"
            />
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                setFormData((prev) => ({ ...prev, imgFile: null }));
              }}
              className="absolute -right-2 -top-2 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* COMBO - LISTA DE PRODUTOS */}
      {formData.tipoProduto === "COMBO" && (
        <div className="space-y-3 rounded-lg border-2 border-purple-200 bg-purple-50/30 p-4">
          <div>
            <Label className="text-sm font-semibold text-gray-800">
              Produtos do Combo *
            </Label>
            <p className="text-xs text-gray-500 mt-1">
              Selecione os produtos que farão parte deste combo
            </p>
          </div>

          <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1">
            {comboOptions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-6 text-center">
                <p className="text-sm text-gray-400">
                  Nenhum produto disponível para combo
                </p>
              </div>
            ) : (
              comboOptions.map((product) => {
                const isSelected = formData.itensCombo.includes(product.id);

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => toggleCombo(product.id)}
                    className={`
                      flex w-full items-center gap-3 rounded-md p-2.5 text-left transition-all
                      hover:bg-gray-50
                      ${
                        isSelected
                          ? "bg-purple-50 ring-1 ring-purple-400"
                          : "bg-white"
                      }
                    `}
                  >
                    <img
                      src={resolveProductImage(product.img)}
                      alt={product.nome}
                      className="h-10 w-10 flex-shrink-0 rounded-md object-cover border border-gray-200"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {product.nome}
                      </p>
                      <p className="text-xs text-gray-500">
                        R$ {Number(product.valor).toFixed(2)}
                        {product.quantidade && (
                          <span className="ml-2">
                            • {product.quantidade} un.
                          </span>
                        )}
                      </p>
                    </div>
                    <div
                      className={`
                        flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border
                        ${
                          isSelected
                            ? "border-purple-500 bg-purple-500 text-white"
                            : "border-gray-300"
                        }
                      `}
                    >
                      {isSelected && (
                        <svg
                          className="h-3 w-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {formData.itensCombo.length > 0 && (
            <div className="flex items-center justify-between rounded-md bg-white px-3 py-2">
              <span className="text-sm text-purple-700">
                {formData.itensCombo.length} produto(s) selecionado(s)
              </span>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, itensCombo: [] })}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Limpar seleção
              </button>
            </div>
          )}
        </div>
      )}

      {/* VISUALIZAÇÕES (READONLY) */}
      {initialData && (
        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500">
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          <span>Visualizações: {formData.visualizacoes}</span>
        </div>
      )}

      {/* SUBMIT */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-6 py-2.5 text-sm font-semibold text-gray-900 transition-all hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Salvando...
            </>
          ) : (
            "Salvar"
          )}
        </button>
      </div>
    </form>
  );
}
