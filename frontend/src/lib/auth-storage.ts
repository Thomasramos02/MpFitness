import type { AuthUser } from "@/services/auth-service"

const AUTH_TOKEN_KEY = "mpfitness.auth.token"
const AUTH_USER_KEY = "mpfitness.auth.user"
const AUTH_COOKIE_NAME = "mpfitness_token"

function isBrowser(): boolean {
  return typeof window !== "undefined"
}

// ✅ Função auxiliar para ler cookie
function parseCookie(name: string): string | null {
  if (!isBrowser()) {
    return null
  }
  const cookies = document.cookie.split('; ')
  for (const cookie of cookies) {
    const [key, value] = cookie.split('=')
    if (key === name && value) {
      return decodeURIComponent(value)
    }
  }
  return null
}

export function getStoredToken(): string | null {
  if (!isBrowser()) {
    return null
  }

  // ✅ OPÇÃO B: Tenta ler do cookie primeiro (não-HttpOnly)
  const cookieToken = parseCookie(AUTH_COOKIE_NAME)
  if (cookieToken) {
    // Se encontrou no cookie, armazena em localStorage para persistência
    window.localStorage.setItem(AUTH_TOKEN_KEY, cookieToken)
    return cookieToken
  }

  // Fallback: localStorage (para auth normal ou sessão anterior)
  return window.localStorage.getItem(AUTH_TOKEN_KEY)
}

export function getStoredUser(): AuthUser | null {
  if (!isBrowser()) {
    return null
  }

  const raw = window.localStorage.getItem(AUTH_USER_KEY)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function persistAuthSession(token: string, user: AuthUser): void {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))

  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=2592000; samesite=lax`
}

export function clearAuthSession(): void {
  if (!isBrowser()) {
    return
  }

  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; samesite=lax`
}
