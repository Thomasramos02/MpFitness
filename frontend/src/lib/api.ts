export class ApiError extends Error {
  status: number
  payload?: unknown

  constructor(message: string, status: number, payload?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.payload = payload
  }
}

const DEFAULT_LOCAL_API_BASE_URL = "http://localhost:8080"

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim()

  if (raw) {
    return raw.replace(/\/$/, "")
  }

  if (process.env.NODE_ENV === "production") {
    return ""
  }

  return DEFAULT_LOCAL_API_BASE_URL
}

function buildMessageFromPayload(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const map = payload as Record<string, unknown>
    const detail = map.detail
    const mensagem = map.mensagem
    const message = map.message
    const erro = map.erro

    const candidate = detail || mensagem || message || erro
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      return candidate
    }
  }

  return `Erro HTTP ${status}`
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  })

  const contentType = response.headers.get("content-type") || ""
  const isJson = contentType.includes("application/json")

  let payload: unknown = undefined

  if (isJson) {
    payload = await response.json().catch(() => undefined)
  } else {
    const text = await response.text().catch(() => "")
    payload = text || undefined
  }

  if (!response.ok) {
    throw new ApiError(buildMessageFromPayload(payload, response.status), response.status, payload)
  }

  return payload as T
}
