import { apiFetch } from "@/lib/api"

export type StatusPedido =
  | "AGUARDANDO_PAGAMENTO"
  | "PAGO"
  | "EM_SEPARACAO"
  | "ENVIADO"
  | "ENTREGUE"
  | "CANCELADO"

export type FormaEntrega = "RETIRADA" | "ENTREGA"

export interface ProdutoResumoDTO {
  id: number
  nome: string
  descricao?: string
  valor: number
  quantidade: number
  img?: string
  tamanho?: string
}

export interface EnderecoDTO {
  rua: string
  numero: string
  complemento?: string
  bairro?: string
  cidade: string
  estado: string
  cep: string
  pais?: string
}

export interface PedidoDTO {
  id: number
  status: StatusPedido
  dataCompra: string
  dataAtualizacao?: string
  formaEntrega: FormaEntrega
  valorTotal: number
  valorProdutos: number
  valorFrete: number
  produtos: ProdutoResumoDTO[]
  enderecoEntrega?: EnderecoDTO
  observacoes?: string
  codigoRastreamento?: string
  dataEntregaPrevista?: string
  cliente?: {
    id: number
    nome: string
    email: string
    telefone?: string
    endereco?: EnderecoDTO
  }
}

type RawOrderItem = {
  produtoId?: number
  id?: number
  nomeProduto?: string | null
  nome?: string | null
  descricaoProduto?: string | null
  valorUnitario?: number | string | null
  valor?: number | string | null
  quantidade?: number | null
  imgProduto?: string | null
  img?: string | null
  tamanhoProduto?: string | null
}

type RawOrder = {
  id?: number | null
  statusPedido?: string | null
  status?: string | null
  dataCompra?: string | null
  dataAtualizacao?: string | null
  formaEntrega?: string | null
  valorTotal?: number | string | null
  valorProdutos?: number | string | null
  valorFrete?: number | string | null
  produtos?: RawOrderItem[] | null
  enderecoEntrega?: {
    rua?: string | null
    numero?: string | null
    complemento?: string | null
    bairro?: string | null
    cidade?: string | null
    estado?: string | null
    cep?: string | null
  } | null
  observacoes?: string | null
  codigoRastreamento?: string | null
  dataEntregaPrevista?: string | null
  cliente?: {
    id?: number | null
    nome?: string | null
    email?: string | null
    telefone?: string | null
    endereco?: {
      rua?: string | null
      numero?: string | null
      complemento?: string | null
      bairro?: string | null
      cidade?: string | null
      estado?: string | null
      cep?: string | null
      pais?: string | null
    } | null
  } | null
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

function normalizeStatus(status?: string | null): StatusPedido {
  switch ((status || "").toUpperCase()) {
    case "PAGO":
      return "PAGO"
    case "EM_SEPARACAO":
      return "EM_SEPARACAO"
    case "ENVIADO":
      return "ENVIADO"
    case "ENTREGUE":
      return "ENTREGUE"
    case "CANCELADO":
      return "CANCELADO"
    case "AGUARDANDO_PAGAMENTO":
    default:
      return "AGUARDANDO_PAGAMENTO"
  }
}

function normalizeFormaEntrega(formaEntrega?: string | null): FormaEntrega {
  return (formaEntrega || "").toUpperCase() === "RETIRADA" ? "RETIRADA" : "ENTREGA"
}

function normalizeOrderItem(item: RawOrderItem): ProdutoResumoDTO {
  return {
    id: Number(item.produtoId ?? item.id ?? 0),
    nome: item.nomeProduto || item.nome || "Produto",
    descricao: item.descricaoProduto || undefined,
    valor: parseNumber(item.valorUnitario ?? item.valor),
    quantidade: Number(item.quantidade ?? 1) || 1,
    img: item.imgProduto || item.img || undefined,
    tamanho: item.tamanhoProduto || undefined,
  }
}

function normalizeOrder(order: RawOrder): PedidoDTO {
  const produtos = (order.produtos || []).map(normalizeOrderItem)
  const valorProdutos =
    order.valorProdutos !== undefined && order.valorProdutos !== null
      ? parseNumber(order.valorProdutos)
      : produtos.reduce((acc, item) => acc + item.valor * item.quantidade, 0)
  const valorFrete = parseNumber(order.valorFrete)
  const valorTotal =
    order.valorTotal !== undefined && order.valorTotal !== null
      ? parseNumber(order.valorTotal)
      : valorProdutos + valorFrete

  return {
    id: Number(order.id || 0),
    status: normalizeStatus(order.statusPedido || order.status),
    dataCompra: order.dataCompra || new Date().toISOString(),
    dataAtualizacao: order.dataAtualizacao || order.dataCompra || undefined,
    formaEntrega: normalizeFormaEntrega(order.formaEntrega),
    valorTotal,
    valorProdutos,
    valorFrete,
    produtos,
    enderecoEntrega: order.enderecoEntrega
      ? {
          rua: order.enderecoEntrega.rua || "",
          numero: order.enderecoEntrega.numero || "",
          complemento: order.enderecoEntrega.complemento || undefined,
          bairro: order.enderecoEntrega.bairro || undefined,
          cidade: order.enderecoEntrega.cidade || "",
          estado: order.enderecoEntrega.estado || "",
          cep: order.enderecoEntrega.cep || "",
        }
      : undefined,
    observacoes: order.observacoes || undefined,
    codigoRastreamento: order.codigoRastreamento || undefined,
    dataEntregaPrevista: order.dataEntregaPrevista || undefined,
    cliente: order.cliente
      ? {
          id: Number(order.cliente.id || 0),
          nome: order.cliente.nome || "Cliente",
          email: order.cliente.email || "",
          telefone: order.cliente.telefone || undefined,
          endereco: order.cliente.endereco
            ? {
                rua: order.cliente.endereco.rua || "",
                numero: order.cliente.endereco.numero || "",
                complemento: order.cliente.endereco.complemento || undefined,
                bairro: order.cliente.endereco.bairro || undefined,
                cidade: order.cliente.endereco.cidade || "",
                estado: order.cliente.endereco.estado || "",
                cep: order.cliente.endereco.cep || "",
                pais: order.cliente.endereco.pais || undefined,
              }
            : undefined,
        }
      : undefined,
  }
}

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function fetchAllOrders(token: string): Promise<PedidoDTO[]> {
  const orders = await apiFetch<RawOrder[]>("/api/pedidos", {
    method: "GET",
    headers: authHeaders(token),
  })

  return orders.map(normalizeOrder)
}

export async function fetchActiveOrders(token: string): Promise<PedidoDTO[]> {
  const orders = await apiFetch<RawOrder[]>("/api/pedidos/ativos", {
    method: "GET",
    headers: authHeaders(token),
  })

  return orders.map(normalizeOrder)
}

export async function fetchOrdersByPeriod(
  inicio: string,
  fim: string,
  token: string
): Promise<PedidoDTO[]> {
  const params = new URLSearchParams()
  params.append("inicio", inicio)
  params.append("fim", fim)

  const orders = await apiFetch<RawOrder[]>(`/api/pedidos/periodo?${params}`, {
    method: "GET",
    headers: authHeaders(token),
  })

  return orders.map(normalizeOrder)
}

export async function fetchOrdersByMonth(
  mes: number,
  ano: number,
  token: string
): Promise<PedidoDTO[]> {
  const orders = await apiFetch<RawOrder[]>(`/api/pedidos/mes?mes=${mes}&ano=${ano}`, {
    method: "GET",
    headers: authHeaders(token),
  })

  return orders.map(normalizeOrder)
}

export async function fetchOrderDetails(pedidoId: number, token: string): Promise<PedidoDTO> {
  const order = await apiFetch<RawOrder>(`/api/pedidos/${pedidoId}`, {
    method: "GET",
    headers: authHeaders(token),
  })

  return normalizeOrder(order)
}

export async function updateOrderStatus(
  pedidoId: number,
  novoStatus: StatusPedido,
  token: string
): Promise<PedidoDTO> {
  const order = await apiFetch<RawOrder>(`/api/pedidos/${pedidoId}/status?novoStatus=${novoStatus}`, {
    method: "PATCH",
    headers: authHeaders(token),
  })

  return normalizeOrder(order)
}

export async function addTrackingCode(
  pedidoId: number,
  codigo: string,
  token: string
): Promise<PedidoDTO> {
  const order = await apiFetch<RawOrder>(
    `/api/pedidos/${pedidoId}/rastreamento?codigo=${encodeURIComponent(codigo)}`,
    {
      method: "PATCH",
      headers: authHeaders(token),
    }
  )

  return normalizeOrder(order)
}

export async function updateDeliveryDate(
  pedidoId: number,
  novaData: string,
  token: string
): Promise<PedidoDTO> {
  const order = await apiFetch<RawOrder>(
    `/api/pedidos/${pedidoId}/previsao-entrega?novaData=${novaData}`,
    {
      method: "PATCH",
      headers: authHeaders(token),
    }
  )

  return normalizeOrder(order)
}

export async function updateOrderObservations(
  pedidoId: number,
  observacoes: string,
  token: string
): Promise<PedidoDTO> {
  const order = await apiFetch<RawOrder>(`/api/pedidos/${pedidoId}/observacoes`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify(observacoes),
  })

  return normalizeOrder(order)
}

export async function cancelOrder(pedidoId: number, token: string): Promise<PedidoDTO> {
  const order = await apiFetch<RawOrder>(`/api/pedidos/${pedidoId}/cancelar`, {
    method: "DELETE",
    headers: authHeaders(token),
  })

  return normalizeOrder(order)
}

export async function fetchCustomerOrders(clienteId: number, token: string): Promise<PedidoDTO[]> {
  const orders = await apiFetch<RawOrder[]>(`/api/pedidos/clientes/${clienteId}/pedidos`, {
    method: "GET",
    headers: authHeaders(token),
  })

  return orders.map(normalizeOrder)
}

export async function getTotalSales(
  inicio: string,
  fim: string,
  token: string
): Promise<number> {
  const response = await apiFetch<number>(
    `/api/pedidos/relatorios/vendas-totais?inicio=${inicio}&fim=${fim}`,
    {
      method: "GET",
      headers: authHeaders(token),
    }
  )

  return Number(response) || 0
}

export async function countOrdersByStatus(
  status: StatusPedido,
  token: string
): Promise<number> {
  const response = await apiFetch<number>(`/api/pedidos/relatorios/contagem-status?status=${status}`, {
    method: "GET",
    headers: authHeaders(token),
  })

  return Number(response) || 0
}
