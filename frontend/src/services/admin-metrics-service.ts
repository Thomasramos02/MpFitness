import { apiFetch } from "@/lib/api"

// Types based on backend DTOs
export interface ProdutoMaisVistoDTO {
  id: number
  nome: string
  categoria: string
  status: string
  visualizacoes: number
}

export interface CheckoutAbandonoEtapaDTO {
  etapa: string
  entradas: number
  conclusoes: number
  abandonos: number
  taxaAbandono: number
}

export interface ClienteRecorrenteDTO {
  clienteId: number
  nomeCliente: string
  totalPedidos: number
  totalGasto: number
}

export interface RupturaDTO {
  produtoId: number
  produtoNome: string
  categoria: string
  ocorrencia: string
  diasSemEstoque: number
}

export interface RecorrenciaClienteDTO {
  clienteId: number
  nomeCliente: string
  totalPedidos: number
}

export interface RecorrenciaDetalhadaDTO {
  taxaRecorrencia: number
  totalClientesComPedidos: number
  totalClientesRecorrentes: number
  clientesRecorrentes: RecorrenciaClienteDTO[]
}

/**
 * Fetch stockout metrics
 * @param token Admin authentication token
 */
export async function fetchRupturas(token: string): Promise<RupturaDTO[]> {
  return apiFetch<RupturaDTO[]>("/api/admin/metricas/rupturas", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Fetch top viewed products
 * @param token Admin authentication token
 * @param limite Number of products to fetch (default: 10)
 */
export async function fetchProdutosMaisVistos(
  token: string,
  limite: number = 10
): Promise<ProdutoMaisVistoDTO[]> {
  return apiFetch<ProdutoMaisVistoDTO[]>(
    `/api/admin/metricas/produtos-mais-vistos?limite=${limite}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )
}

/**
 * Fetch checkout abandonment data by stage
 * @param token Admin authentication token
 * @param inicio Start date (ISO format, optional)
 * @param fim End date (ISO format, optional)
 */
export async function fetchAbandonoCheckout(
  token: string,
  inicio?: string,
  fim?: string
): Promise<CheckoutAbandonoEtapaDTO[]> {
  const params = new URLSearchParams()
  if (inicio) params.append("inicio", inicio)
  if (fim) params.append("fim", fim)

  const query = params.toString()
  const path = query ? `/api/admin/metricas/abandono-checkout?${query}` : "/api/admin/metricas/abandono-checkout"

  return apiFetch<CheckoutAbandonoEtapaDTO[]>(path, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Fetch detailed customer recurrence data
 * @param token Admin authentication token
 */
export async function fetchRecorrenciaDetalhada(token: string): Promise<RecorrenciaDetalhadaDTO> {
  return apiFetch<RecorrenciaDetalhadaDTO>("/api/admin/metricas/recorrencia-detalhada", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}
