import { getStoredToken } from '@/lib/auth-storage'

export interface BackendFreightResult {
  valorFrete: number
}

export async function calcularFreteBackend(cepDestino: string, itemsCount: number): Promise<BackendFreightResult> {
  const token = getStoredToken()

  const res = await fetch('/api/fretes/calc', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ cepDestino, itemsCount }),
  })

  if (!res.ok) {
    throw new Error('Falha ao calcular frete')
  }

  const json = await res.json()
  return { valorFrete: Number(json.valorFrete) }
}
