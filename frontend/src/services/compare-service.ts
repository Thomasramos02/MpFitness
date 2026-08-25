import { apiFetch } from "@/lib/api"
import type { CustomerProductItem } from "@/services/wishlist-service"

interface BackendCustomerProductItem {
  id: number
  nome: string
  img?: string | null
  categoria?: string | null
  valor: number | string
  valorPromocional?: number | string | null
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

function mapBackendToItem(item: BackendCustomerProductItem): CustomerProductItem {
  const basePrice = parseNumber(item.valor)
  const promotionalPrice = parseNumber(item.valorPromocional)
  const hasPromotion = promotionalPrice > 0 && promotionalPrice < basePrice

  return {
    id: String(item.id),
    name: item.nome,
    price: hasPromotion ? promotionalPrice : basePrice,
    image: item.img || "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=400&h=400&fit=crop",
    brand: "MPFitness",
    category: item.categoria || "Geral",
  }
}

function mapBackendList(items: BackendCustomerProductItem[]): CustomerProductItem[] {
  return items
    .filter((item) => item && item.id !== undefined && item.nome)
    .map(mapBackendToItem)
}

export async function fetchCompareList(token: string): Promise<CustomerProductItem[]> {
  const payload = await apiFetch<BackendCustomerProductItem[]>("/api/compare/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return mapBackendList(payload)
}

export async function addProductToCompare(produtoId: number, token: string): Promise<CustomerProductItem[]> {
  const payload = await apiFetch<BackendCustomerProductItem[]>(`/api/compare/${produtoId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return mapBackendList(payload)
}

export async function removeProductFromCompare(produtoId: number, token: string): Promise<CustomerProductItem[]> {
  const payload = await apiFetch<BackendCustomerProductItem[]>(`/api/compare/${produtoId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return mapBackendList(payload)
}
