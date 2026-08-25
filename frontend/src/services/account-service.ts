import { apiFetch } from "@/lib/api"
import type { EnderecoPayload } from "@/services/auth-service"

export interface AccountProfile {
  id: number
  nome: string
  email: string
  telefone?: string | null
  role?: "ADMIN" | "CLIENTE"
  endereco?: EnderecoPayload | null
}

export interface AccountPhoneResponse {
  telefone: string
}

export type AccountAddressResponse = EnderecoPayload

export interface UpdateAccountRequest {
  nome: string
  email: string
  telefone: string
  endereco: EnderecoPayload
}

function withAuth(token: string, withJson = false): HeadersInit {
  return {
    ...(withJson ? { "Content-Type": "application/json" } : {}),
    Authorization: `Bearer ${token}`,
  }
}

export async function getMyAccount(token: string): Promise<AccountProfile> {
  return apiFetch<AccountProfile>("/api/clientes/me", {
    method: "GET",
    headers: withAuth(token),
  })
}

export async function getMyPhone(token: string): Promise<string | null> {
  try {
    const response = await apiFetch<AccountPhoneResponse>("/api/clientes/telefone", {
      method: "GET",
      headers: withAuth(token),
    })

    return response.telefone || null
  } catch {
    return null
  }
}

export async function getMyAddress(token: string): Promise<AccountAddressResponse | null> {
  try {
    return await apiFetch<AccountAddressResponse>("/api/clientes/endereco", {
      method: "GET",
      headers: withAuth(token),
    })
  } catch {
    return null
  }
}

export async function updateMyAccount(token: string, payload: UpdateAccountRequest): Promise<AccountProfile> {
  return apiFetch<AccountProfile>("/api/clientes/atualizar", {
    method: "PUT",
    headers: withAuth(token, true),
    body: JSON.stringify(payload),
  })
}

export async function updateMyPassword(token: string, novaSenha: string): Promise<void> {
  await apiFetch<string>("/api/clientes/atualizar-senha", {
    method: "PUT",
    headers: withAuth(token, true),
    body: JSON.stringify({ novaSenha }),
  })
}

export async function deleteMyAccount(token: string): Promise<void> {
  await apiFetch<void>("/api/clientes/remover", {
    method: "DELETE",
    headers: withAuth(token),
  })
}
