export type OrderStatus =   | "AGUARDANDO_PAGAMENTO"
  | "PAGO"
  | "EM_SEPARACAO"
  | "ENVIADO"
  | "ENTREGUE"
  | "CANCELADO"
  | "RESERVA_EXPIRADA"

export interface OrderItem {
  id: string
  name: string
  image: string
  price: number
  quantity: number
  size?: string
}

export interface Order {
  rawId: number
  id: string
  customer: {
    name: string
    email: string
    phone: string
  }
  items: OrderItem[]
  total: number
  subtotal: number
  shipping: number
  status: OrderStatus
  paymentMethod: string
  shippingAddress: {
    street: string
    number: string
    complement?: string
    neighborhood: string
    city: string
    state: string
    zipCode: string
  }
  trackingCode?: string
  createdAt: string
  updatedAt: string
  observacoes?: string
  dataEntregaPrevista?: string
  expiresAt?: string
  preferenceId?: string
  initPoint?: string
  sandboxInitPoint?: string
  formaEntrega: "RETIRADA" | "ENTREGA"
}


export const statusLabels: Record<OrderStatus, string> = {
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento",
  PAGO: "Pago",
  EM_SEPARACAO: "Em separação",
  ENVIADO: "Enviado",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
  RESERVA_EXPIRADA: "Reserva expirada",
}

export const statusColors: Record<OrderStatus, string> = {
  AGUARDANDO_PAGAMENTO: "bg-yellow-100 text-yellow-800",
  PAGO:                 "bg-blue-100 text-blue-800",
  EM_SEPARACAO:         "bg-purple-100 text-purple-800",
  ENVIADO:              "bg-orange-100 text-orange-800",
  ENTREGUE:             "bg-green-100 text-green-800",
  CANCELADO:            "bg-red-100 text-red-800",
  RESERVA_EXPIRADA:     "bg-gray-100 text-gray-700",
}
