import { apiFetch } from "@/lib/api"

interface PaymentPreferenceResponse {
  id: string
  initPoint?: string | null
  sandboxInitPoint?: string | null
}

function getAuthHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }
}

export async function createPaymentPreference(
  pedidoId: number,
  token: string,
): Promise<PaymentPreferenceResponse> {
  return apiFetch<PaymentPreferenceResponse>(`/api/payments/create-preference/${pedidoId}`, {
    method: "POST",
    headers: getAuthHeaders(token),
    body: JSON.stringify({}),
  })
}
