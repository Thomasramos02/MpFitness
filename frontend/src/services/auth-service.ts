import { apiFetch } from "@/lib/api"

export interface LoginRequest {
  email: string
  senha: string
}

export interface RegisterRequest {
  email: string
  nome: string
  senha: string
}

export interface AuthTokenResponse {
  token: string
}

export interface AuthUser {
  id: number
  nome: string
  email: string
  role?: "ADMIN" | "CLIENTE"
  telefone?: string | null
}

export interface EnderecoPayload {
  cep: string
  rua: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  estado: string
}

export interface CompleteProfileRequest {
  nome: string
  email: string
  telefone: string
  endereco: EnderecoPayload
}

export async function loginWithEmailSenha(payload: LoginRequest): Promise<AuthTokenResponse> {
  return apiFetch<AuthTokenResponse>("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
}

export async function registerWithEmailSenha(payload: RegisterRequest): Promise<void> {
  await apiFetch<unknown>("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
}

export async function getAuthenticatedUser(token: string): Promise<AuthUser> {
  return apiFetch<AuthUser>("/api/clientes/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function completeCustomerProfile(
  token: string,
  payload: CompleteProfileRequest,
): Promise<AuthUser> {
  return apiFetch<AuthUser>("/api/clientes/atualizar", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
}

export async function forgotPassword(email: string): Promise<void> {
  await apiFetch<unknown>("/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  })
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await apiFetch<unknown>("/api/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, novaSenha: newPassword }),
  })
}
