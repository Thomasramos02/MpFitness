import { apiFetch } from "@/lib/api"
import {
  PRODUCT_CATEGORIES,
  getProductCategoryValue,
  type ProductCategoryValue,
} from "@/lib/product-categories"

export interface ProdutoDTO {
  id: number
  nome: string
  descricao?: string
  valor: number
  img?: string | null
  quantidade: number
  tamanho?: string | null
  tipoProduto: "UNICO" | "COMBO"
  categoria: string
  emOferta: boolean
  valorPromocional?: number | null
  status: "ATIVO" | "INATIVO"
  visualizacoes: number
  itensCombo: Array<Pick<ProdutoDTO, "id" | "nome">>
  precoEfetivo: number
}

export interface CriarProdutoRequest {
  nome: string
  descricao?: string
  valor: number
  img?: string | null
  quantidade: number
  tamanho?: string
  tipoProduto?: "UNICO" | "COMBO"
  categoria: string
  emOferta?: boolean
  valorPromocional?: number
  status?: "ATIVO" | "INATIVO"
  itensCombo?: Array<{ id: number }>
}

export interface AtualizarEstoqueRequest {
  quantidade: number
}

type RawProduto = {
  id?: number
  nome?: string | null
  descricao?: string | null
  valor?: number | string | null
  img?: string | null
  quantidade?: number | null
  tamanho?: string | null
  tipoProduto?: string | null
  categoria?: string | null
  emOferta?: boolean | null
  valorPromocional?: number | string | null
  status?: string | null
  visualizacoes?: number | null
  itensCombo?: RawProduto[] | null
}

function parseNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") {
    return value
  }

  if (typeof value === "string") {
    const parsed = Number(value)
    if (!Number.isNaN(parsed)) {
      return parsed
    }
  }

  return 0
}

function normalizeProduct(produto: RawProduto): ProdutoDTO {
  const valor = parseNumber(produto.valor)
  const valorPromocional =
    produto.valorPromocional !== undefined && produto.valorPromocional !== null
      ? parseNumber(produto.valorPromocional)
      : null
  const emOferta = Boolean(produto.emOferta)
  const precoEfetivo =
    emOferta && valorPromocional !== null && valorPromocional > 0 && valorPromocional < valor
      ? valorPromocional
      : valor

  return {
    id: Number(produto.id || 0),
    nome: produto.nome || "Produto",
    descricao: produto.descricao || "",
    valor,
    img: produto.img || null,
    quantidade: Number(produto.quantidade || 0),
    tamanho: produto.tamanho || null,
    tipoProduto: (produto.tipoProduto || "UNICO") as "UNICO" | "COMBO",
    categoria: getProductCategoryValue(produto.categoria),
    emOferta,
    valorPromocional,
    status: ((produto.status || "ATIVO").toUpperCase() === "INATIVO" ? "INATIVO" : "ATIVO") as
      | "ATIVO"
      | "INATIVO",
    visualizacoes: Number(produto.visualizacoes || 0),
    itensCombo: (produto.itensCombo || []).map((comboItem) => ({
      id: Number(comboItem.id || 0),
      nome: comboItem.nome || "Produto",
    })),
    precoEfetivo,
  }
}

function serializeProdutoDTO(produto: Partial<CriarProdutoRequest>): Record<string, unknown> {
  return {
    nome: produto.nome,
    descricao: produto.descricao,
    valor: parseNumber(produto.valor),
    img: produto.img,
    quantidade: produto.quantidade,
    tamanho: produto.tamanho,
    tipoProduto: produto.tipoProduto || "UNICO",
    categoria: getProductCategoryValue(produto.categoria),
    emOferta: produto.emOferta || false,
    valorPromocional: produto.valorPromocional,
    status: produto.status || "ATIVO",
    itensCombo: produto.itensCombo,
  }
}

/**
 * Fetch all products (admin only)
 */
export async function fetchAllProducts(token: string): Promise<ProdutoDTO[]> {
  const products = await apiFetch<RawProduto[]>("/api/produtos", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return products.map(normalizeProduct)
}

/**
 * Fetch active products
 */
export async function fetchActiveProducts(token: string): Promise<ProdutoDTO[]> {
  const products = await apiFetch<RawProduto[]>("/api/produtos/ativos", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return products.map(normalizeProduct)
}

/**
 * Fetch inactive products
 */
export async function fetchInactiveProducts(token: string): Promise<ProdutoDTO[]> {
  const products = await apiFetch<RawProduto[]>("/api/produtos/inativos", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return products.map(normalizeProduct)
}

/**
 * Fetch products by category
 */
export async function fetchProductsByCategory(
  category: string,
  token: string
): Promise<ProdutoDTO[]> {
  const products = await apiFetch<RawProduto[]>(`/api/produtos/categoria/${encodeURIComponent(category)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return products.map(normalizeProduct)
}

/**
 * Fetch categories
 */
type RawCategory = string | { value?: string | null; label?: string | null }

export async function fetchCategories(token: string): Promise<ProductCategoryValue[]> {
  const categories = await apiFetch<RawCategory[]>("/api/produtos/categorias", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!Array.isArray(categories) || categories.length === 0) {
    return PRODUCT_CATEGORIES.map((category) => category.value)
  }

  return categories.map((category) =>
    getProductCategoryValue(typeof category === "string" ? category : category.label || category.value),
  )
}

/**
 * Get product by ID
 */
export async function fetchProductById(id: number, token: string): Promise<ProdutoDTO> {
  const product = await apiFetch<RawProduto>(`/api/produtos/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return normalizeProduct(product)
}

/**
 * Create new product (admin only)
 */
export async function createProduct(
  produto: CriarProdutoRequest,
  token: string
): Promise<ProdutoDTO> {
  const created = await apiFetch<RawProduto>("/api/produtos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(serializeProdutoDTO(produto)),
  })

  return normalizeProduct(created)
}

/**
 * Update product (admin only)
 */
export async function updateProduct(
  id: number,
  produto: Partial<CriarProdutoRequest>,
  token: string
): Promise<ProdutoDTO> {
  const updated = await apiFetch<RawProduto>(`/api/produtos/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(serializeProdutoDTO(produto)),
  })

  return normalizeProduct(updated)
}

/**
 * Delete product (admin only)
 */
export async function deleteProduct(id: number, token: string): Promise<void> {
  await apiFetch<void>(`/api/produtos/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Check product stock
 */
export async function checkProductStock(id: number, token: string): Promise<number> {
  const response = await apiFetch<{ estoque: number }>(`/api/produtos/${id}/estoque`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  return response.estoque
}

/**
 * Update product stock
 */
export async function updateProductStock(
  id: number,
  quantidade: number,
  token: string
): Promise<void> {
  await apiFetch<void>(`/api/produtos/${id}/atualizar-estoque?quantidade=${quantidade}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Update stock in batch
 */
export async function updateProductStockBatch(
  items: Record<number, number>,
  token: string
): Promise<void> {
  await apiFetch<void>("/api/produtos/atualizar-estoque-lote", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(items),
  })
}

/**
 * Verify if product has stock
 */
export async function verifyProductStock(
  id: number,
  quantidade: number,
  token: string
): Promise<boolean> {
  const response = await apiFetch<{ disponivel: boolean }>(
    `/api/produtos/${id}/verificar-estoque?quantidade=${quantidade}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )
  return response.disponivel
}
