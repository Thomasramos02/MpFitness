import { apiFetch } from "@/lib/api"
import type { Order, OrderStatus } from "@/lib/orders-data"

interface BackendAddress {
  rua?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cidade?: string | null
  estado?: string | null
  cep?: string | null
}

interface BackendCustomer {
  nome?: string | null
  email?: string | null
  telefone?: string | null
}

interface BackendOrderItem {
  produtoId?: number
  nomeProduto?: string | null
  nome?: string | null
  img?: string | null | object
  valorUnitario?: number | string
  valor?: number | string
  quantidade?: number
}

interface BackendOrder {
  id: number
  statusPedido?: string | null
  status?: string | null
  dataCompra?: string | null
  dataAtualizacao?: string | null
  valorTotal?: number | string | null
  valorProdutos?: number | string | null
  valorFrete?: number | string | null
  formaEntrega?: string | null
  codigoRastreamento?: string | null
  pagamentoExternoId?: string | null
  preferenciaPagamentoId?: string | null
  preferenciaInitPoint?: string | null
  preferenciaSandboxInitPoint?: string | null
  dataExpiracaoReserva?: string | null
  cliente?: BackendCustomer | null
  produtos?: BackendOrderItem[]
  enderecoEntrega?: BackendAddress | null
  paymentMethod?: string | null
  observacoes?: string | null
  dataEntregaPrevista?: string | null
}

export interface FinalizeOrderInput {
  clienteId: number
  token: string
  formaEntrega: "RETIRADA" | "ENTREGA"
  enderecoEntrega?: {
    rua: string
    numero: string
    complemento?: string
    bairro: string
    cidade: string
    estado: string
    cep: string
    pais?: string
  }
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

function mapOrderStatus(status: string | null | undefined): OrderStatus {
   const s = (status || "").toUpperCase()
    const valid: OrderStatus[] = [
      "AGUARDANDO_PAGAMENTO",
      "PAGO",
      "EM_SEPARACAO",
      "ENVIADO",
      "ENTREGUE",
      "CANCELADO",
    ]
    return valid.includes(s as OrderStatus) ? (s as OrderStatus) : "AGUARDANDO_PAGAMENTO"
}

function formatOrderId(id: number): string {
  return `ORD-${String(id).padStart(6, "0")}`
}

function mapOrderItem(item: BackendOrderItem): Order["items"][number] {
  const rawImage = item.img;
  const image = typeof rawImage == "string" && rawImage.startsWith("{")? (JSON.parse(rawImage) as { url?: string}).url ?? "": (rawImage as string) ?? ""
  return {
    id: String(item.produtoId || "0"),
    name: item.nomeProduto || item.nome || "Produto",
    image:
      image ||
      "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=100&h=100&fit=crop",
    price: parseNumber(item.valorUnitario ?? item.valor),
    quantity: item.quantidade || 1,
  }
}

const RESERVATION_EXPIRATION_MINUTES = 15

function resolveReservationExpiration(
  dataCompra?: string | null,
  dataExpiracaoReserva?: string | null,
): string | undefined {
  const createdAtMs = dataCompra ? new Date(dataCompra).getTime() : Number.NaN

  if (!Number.isNaN(createdAtMs)) {
    return new Date(
      createdAtMs + RESERVATION_EXPIRATION_MINUTES * 60 * 1000,
    ).toISOString()
  }

  if (dataExpiracaoReserva) {
    const expirationMs = new Date(dataExpiracaoReserva).getTime()
    if (!Number.isNaN(expirationMs)) {
      return new Date(expirationMs).toISOString()
    }
  }

  return undefined
}

function mapBackendOrder(order: BackendOrder): Order {
  const items = (order.produtos || []).map(mapOrderItem)
  const subtotal =
    order.valorProdutos !== undefined && order.valorProdutos !== null
      ? parseNumber(order.valorProdutos)
      : items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const shipping = parseNumber(order.valorFrete)
  const total =
    order.valorTotal !== undefined && order.valorTotal !== null
      ? parseNumber(order.valorTotal)
      : subtotal + shipping

  return {
    rawId: order.id,
    id: formatOrderId(order.id),
    customer: {
      name: order.cliente?.nome || "Cliente",
      email: order.cliente?.email || "",
      phone: order.cliente?.telefone || "",
    },
    items,
    total,
    subtotal,
    shipping,
    status: mapOrderStatus(order.statusPedido || order.status),
    paymentMethod: order.paymentMethod || order.pagamentoExternoId || "Pagamento online",
    shippingAddress: {
      street: order.enderecoEntrega?.rua || "",
      number: order.enderecoEntrega?.numero || "",
      complement: order.enderecoEntrega?.complemento || undefined,
      neighborhood: order.enderecoEntrega?.bairro || "",
      city: order.enderecoEntrega?.cidade || "",
      state: order.enderecoEntrega?.estado || "",
      zipCode: order.enderecoEntrega?.cep || "",
    },
    trackingCode: order.codigoRastreamento || undefined,
    createdAt: order.dataCompra || new Date().toISOString(),
    updatedAt: order.dataAtualizacao || order.dataCompra || new Date().toISOString(),
    observacoes: order.observacoes || undefined,
    dataEntregaPrevista: order.dataEntregaPrevista || undefined,
    expiresAt: resolveReservationExpiration(order.dataCompra, order.dataExpiracaoReserva),
    preferenceId: order.preferenciaPagamentoId || undefined,
    initPoint: order.preferenciaInitPoint || undefined,
    sandboxInitPoint: order.preferenciaSandboxInitPoint || undefined,
    formaEntrega: (order.formaEntrega === "ENTREGA" ? "ENTREGA" : "RETIRADA"),
  }
}

function getAuthHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function listCustomerOrders(clienteId: number, token: string): Promise<Order[]> {
  const orders = await apiFetch<BackendOrder[]>(`/api/pedidos/clientes/${clienteId}/pedidos`, {
    method: "GET",
    headers: getAuthHeaders(token),
  })
   const detailed = await Promise.all(orders.map((order) => getOrderById(order.id,token)))

  return detailed;
}

export async function getOrderById(pedidoId: number, token: string): Promise<Order> {
  const order = await apiFetch<BackendOrder>(`/api/pedidos/${pedidoId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  })

  return mapBackendOrder(order)
}

export async function finalizeOrder(input: FinalizeOrderInput): Promise<{ orderId: number }> {
  const body =
    input.formaEntrega === "ENTREGA" && input.enderecoEntrega
      ? JSON.stringify(input.enderecoEntrega)
      : undefined

  const createdOrder = await apiFetch<BackendOrder>(
    `/api/pedidos/finalizar/${input.clienteId}?formaEntrega=${input.formaEntrega}`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(input.token),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body,
    },
  )

  return { orderId: createdOrder.id }
}
