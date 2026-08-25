import { ApiError, apiFetch } from "@/lib/api"
import type { Product } from "@/lib/products-data"
import {
  resolveBrand,
  resolveDefaultSubcategory,
  resolveProductCategory,
  resolveProductImage,
  resolveProductPrice,
} from "@/lib/product-mappers"

interface BackendProduct {
  id: number
  nome: string
  descricao?: string | null
  valor: number | string
  valorPromocional?: number | string | null
  img?: string | null
  quantidade: number
  categoria?: string | null
  status?: string | null
  tipoProduto?: string
  itensCombo?: Array<{
    id: number
    nome: string
    valor: number | string
  }> | null
}

function mapBackendToUiProduct(input: BackendProduct): Product {
  const category = resolveProductCategory(input.categoria)
  const priceInfo = resolveProductPrice(input.valor, input.valorPromocional)
  const isCombo = input.tipoProduto === "COMBO"

  return {
    id: String(input.id),
    name: input.nome,
    brand: resolveBrand(input.nome),
    price: priceInfo.price,
    originalPrice: priceInfo.originalPrice,
    image: resolveProductImage(input.img),
    category,
    subcategory: resolveDefaultSubcategory(category),
    rating: 4.6,
    reviews: 0,
    discount: priceInfo.discount,
    isNew: false,
    description: input.descricao || "Produto sem descricao cadastrada.",
    stock: input.quantidade,
    tipoProduto: input.tipoProduto,
    isCombo,
    comboItems: isCombo && input.itensCombo ? input.itensCombo.map(item => ({
      id: String(item.id),
      name: item.nome,
      price: typeof item.valor === 'string' ? parseFloat(item.valor) : item.valor
    })) : undefined
  }
}

function normalizeBackendList(items: BackendProduct[]): Product[] {
  return items
    .filter((item) => item && item.id !== undefined && item.nome)
    .map(mapBackendToUiProduct)
}

async function fetchBackendProducts(): Promise<Product[]> {
  const backendItems = await apiFetch<BackendProduct[]>("/api/produtos/ativos")
  return normalizeBackendList(backendItems)
}

async function fetchBackendProductById(id: string): Promise<Product | null> {
  try {
    const backendItem = await apiFetch<BackendProduct>(`/api/produtos/${id}`)
    return mapBackendToUiProduct(backendItem)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null
    }

    throw error
  }
}

async function registerProductView(id: string): Promise<void> {
  await apiFetch<unknown>(`/api/produtos/${id}/visualizacao`, {
    method: "POST",
  })
}

export async function getCatalogProducts(): Promise<Product[]> {
  return fetchBackendProducts()
}

export async function getCatalogProductById(id: string): Promise<Product | null> {
  try {
    const backendProduct = await fetchBackendProductById(id)
    if (backendProduct) {
      void registerProductView(id).catch(() => {
        // analytics call should not block product rendering
      })
      return backendProduct
    }
  } catch {
    return null
  }

  return null
}
