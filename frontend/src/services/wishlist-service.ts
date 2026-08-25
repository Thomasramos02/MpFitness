import { apiFetch } from "@/lib/api"
import { resolveProductImage, resolveProductPrice } from "@/lib/product-mappers"
import { getProductCategoryValue } from "@/lib/product-categories"

export interface CustomerProductItem {
  id: string
  name: string
  price: number
  image: string
  brand: string
  category: string
}

interface BackendCustomerProductItem {
  id: number
  nome: string
  img?: string | null
  categoria?: string | null
  valor: number | string
  valorPromocional?: number | string | null
}

function mapBackendToItem(item: BackendCustomerProductItem): CustomerProductItem {
  const priceInfo = resolveProductPrice(item.valor, item.valorPromocional)

  return {
    id: String(item.id),
    name: item.nome,
    price: priceInfo.price,
    image: resolveProductImage(item.img),
    brand: "MPFitness",
    category: getProductCategoryValue(item.categoria),
  }
}

function mapBackendList(items: BackendCustomerProductItem[]): CustomerProductItem[] {
  return items
    .filter((item) => item && item.id !== undefined && item.nome)
    .map(mapBackendToItem)
}

export async function fetchCustomerWishlist(token: string): Promise<CustomerProductItem[]> {
  const payload = await apiFetch<BackendCustomerProductItem[]>("/api/wishlist/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return mapBackendList(payload)
}

export async function addProductToWishlist(produtoId: number, token: string): Promise<CustomerProductItem[]> {
  const payload = await apiFetch<BackendCustomerProductItem[]>(`/api/wishlist/${produtoId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return mapBackendList(payload)
}

export async function removeProductFromWishlist(produtoId: number, token: string): Promise<CustomerProductItem[]> {
  const payload = await apiFetch<BackendCustomerProductItem[]>(`/api/wishlist/${produtoId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return mapBackendList(payload)
}
