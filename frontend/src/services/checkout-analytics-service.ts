import { apiFetch } from "@/lib/api"

export type CheckoutEtapa = "CARRINHO" | "IDENTIFICACAO" | "ENDERECO" | "PAGAMENTO" | "CONFIRMACAO"
export type CheckoutEvento = "ENTRADA" | "CONCLUSAO" | "ABANDONO"

interface CheckoutEventPayload {
  sessionId: string
  clienteId?: number
  etapa: CheckoutEtapa
  evento: CheckoutEvento
}

const CHECKOUT_SESSION_STORAGE_KEY = "mpfitness-checkout-session-id"

function createSessionId(): string {
  const randomValue = Math.random().toString(36).slice(2, 10)
  return `sess-${Date.now()}-${randomValue}`
}

export function getCheckoutSessionId(): string {
  if (typeof window === "undefined") {
    return createSessionId()
  }

  const stored = window.sessionStorage.getItem(CHECKOUT_SESSION_STORAGE_KEY)
  if (stored) {
    return stored
  }

  const sessionId = createSessionId()
  window.sessionStorage.setItem(CHECKOUT_SESSION_STORAGE_KEY, sessionId)
  return sessionId
}

export async function sendCheckoutEvent(payload: CheckoutEventPayload): Promise<void> {
  await apiFetch<unknown>("/api/checkout-analytics/eventos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
}
