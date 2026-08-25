import { ApiError, apiFetch, getApiBaseUrl } from "@/lib/api"

describe("api", () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    jest.restoreAllMocks()
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:9090/"
    ;(global as typeof globalThis & { fetch: jest.Mock }).fetch = jest.fn()
  })

  afterAll(() => {
    if (originalFetch) {
      global.fetch = originalFetch
    } else {
      delete (global as Partial<typeof globalThis>).fetch
    }
  })

  test("getApiBaseUrl remove barra final", () => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:9090/"

    expect(getApiBaseUrl()).toBe("http://localhost:9090")
  })

  test("apiFetch inclui Accept e retorna payload JSON", async () => {
    const fetchSpy = global.fetch as jest.Mock
    fetchSpy.mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: async () => ({ ok: true }),
      text: async () => "",
    } as unknown as Response)

    const result = await apiFetch<{ ok: boolean }>("/health", { method: "GET" })

    expect(result).toEqual({ ok: true })
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:9090/health",
      expect.objectContaining({
        method: "GET",
        cache: "no-store",
        headers: expect.objectContaining({ Accept: "application/json" }),
      }),
    )
  })

  test("apiFetch lanca ApiError com mensagem detalhada", async () => {
    const fetchSpy = global.fetch as jest.Mock
    fetchSpy.mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => "application/json" },
      json: async () => ({ detail: "Token expirado" }),
      text: async () => "",
    } as unknown as Response)

    await expect(apiFetch("/private")).rejects.toEqual(
      expect.objectContaining<ApiError>({
        name: "ApiError",
        status: 401,
        message: "Token expirado",
      }),
    )
  })
})
