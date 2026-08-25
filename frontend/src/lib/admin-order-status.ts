import type { StatusPedido } from "@/services/admin-orders-service"

export const ADMIN_STATUS_LABELS: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento",
  PAGO: "Pago",
  EM_SEPARACAO: "Em separacao",
  ENVIADO: "Enviado",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
}

export const ADMIN_STATUS_COLORS: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: "bg-amber-50 text-black border border-amber-100",
  PAGO: "bg-amber-100 text-amber-800 border border-amber-200",
  EM_SEPARACAO: "bg-amber-100 text-amber-800 border border-amber-200",
  ENVIADO: "bg-amber-100 text-amber-800 border border-amber-200",
  ENTREGUE: "bg-amber-100 text-amber-800 border border-amber-200",
  CANCELADO: "bg-rose-50 text-rose-700 border border-rose-200",
}

export const ADMIN_STATUS_FLOW: StatusPedido[] = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "EM_SEPARACAO",
  "ENVIADO",
  "ENTREGUE",
  "CANCELADO",
]
