import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  persistAuthSession,
} from "@/lib/auth-storage"

const AUTH_TOKEN_KEY = "mpfitness.auth.token"
const AUTH_USER_KEY = "mpfitness.auth.user"

describe("auth-storage", () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.cookie = "mpfitness_token=; path=/; max-age=0; samesite=lax"
  })

  test("getStoredToken prioriza cookie e sincroniza localStorage", () => {
    document.cookie = "mpfitness_token=token-cookie; path=/"

    const token = getStoredToken()

    expect(token).toBe("token-cookie")
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe("token-cookie")
  })

  test("getStoredToken usa localStorage quando cookie nao existe", () => {
    window.localStorage.setItem(AUTH_TOKEN_KEY, "token-local")

    expect(getStoredToken()).toBe("token-local")
  })

  test("persistAuthSession salva token e usuario", () => {
    persistAuthSession("token-123", {
      id: 1,
      nome: "Maria",
      email: "maria@example.com",
      role: "CLIENTE",
    })

    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe("token-123")
    expect(window.localStorage.getItem(AUTH_USER_KEY)).toContain("maria@example.com")
    expect(document.cookie).toContain("mpfitness_token=token-123")
  })

  test("clearAuthSession limpa localStorage e cookie", () => {
    persistAuthSession("token-123", {
      id: 1,
      nome: "Maria",
      email: "maria@example.com",
      role: "CLIENTE",
    })

    clearAuthSession()

    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull()
    expect(window.localStorage.getItem(AUTH_USER_KEY)).toBeNull()
    expect(document.cookie).toBe("")
  })

  test("getStoredUser retorna null para JSON invalido", () => {
    window.localStorage.setItem(AUTH_USER_KEY, "{invalid-json")

    expect(getStoredUser()).toBeNull()
  })
})
