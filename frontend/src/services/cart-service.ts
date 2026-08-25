import { apiFetch } from "@/lib/api"
import type { CartItem } from "@/contexts/cart-context"
import { resolveProductImage, resolveProductPrice } from "@/lib/product-mappers"

interface BackendCartProduct {
  id: number
  nome: string
  valor: number | string
  valorPromocional?: number | string | null
  img?: string | null
}

interface BackendCartItem {
  id: number
  quantidade: number
  produto: BackendCartProduct
}

interface BackendCart {
  id: number
  itens: BackendCartItem[]
  valorTotal?: number | string | null
}

export interface CartSnapshot {
  items: CartItem[]
  totalItems: number
  totalPrice: number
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

function mapBackendCartItem(item: BackendCartItem): CartItem {
  const prices = resolveProductPrice(item.produto.valor, item.produto.valorPromocional)

  return {
    id: String(item.produto.id),
    name: item.produto.nome,
    image: resolveProductImage(item.produto.img),
    quantity: item.quantidade,
    price: prices.price,
    originalPrice: prices.originalPrice,
  }
}

function toSnapshot(cart: BackendCart | null | undefined): CartSnapshot {
  const items = (cart?.itens || []).map(mapBackendCartItem)
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)
  const totalPrice =
    cart?.valorTotal !== undefined && cart?.valorTotal !== null
      ? parseNumber(cart.valorTotal)
      : items.reduce((acc, item) => acc + item.price * item.quantity, 0)

  return {
    items,
    totalItems,
    totalPrice,
  }
}

function getAuthHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function fetchCustomerCart(clienteId: number, token: string): Promise<CartSnapshot> {
  const cart = await apiFetch<BackendCart>(`/clientes/${clienteId}/carrinho`, {
    method: "GET",
    headers: getAuthHeaders(token),
  })

  return toSnapshot(cart)
}

export async function addProductToCustomerCart(
  clienteId: number,
  produtoId: number,
  quantidade: number,
  token: string,
): Promise<CartSnapshot> {
  const cart = await apiFetch<BackendCart>(
    `/clientes/${clienteId}/carrinho/adicionar/${produtoId}?quantidade=${quantidade}`,
    {
      method: "POST",
      headers: getAuthHeaders(token),
    },
  )

  return toSnapshot(cart)
}

export async function updateCustomerCartItemQuantity(
  clienteId: number,
  produtoId: number,
  quantidade: number,
  token: string,
): Promise<CartSnapshot> {
  const cart = await apiFetch<BackendCart>(
    `/clientes/${clienteId}/carrinho/atualizar/${produtoId}?quantidade=${quantidade}`,
    {
      method: "PUT",
      headers: getAuthHeaders(token),
    },
  )

  return toSnapshot(cart)
}

export async function removeProductFromCustomerCart(
  clienteId: number,
  produtoId: number,
  token: string,
): Promise<CartSnapshot> {
  const cart = await apiFetch<BackendCart>(`/clientes/${clienteId}/carrinho/remover/${produtoId}`, {
    method: "DELETE",
    headers: getAuthHeaders(token),
  })

  return toSnapshot(cart)
}
