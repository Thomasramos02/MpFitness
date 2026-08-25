import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

function getProvidedApiKey(request: Request): string | null {
  const headerKey = request.headers.get("x-api-key")
  if (headerKey) {
    return headerKey
  }

  const url = new URL(request.url)
  return url.searchParams.get("key")
}

export async function GET(request: Request) {
  const expectedApiKey = process.env.KEEP_ALIVE_API_KEY

  if (!expectedApiKey) {
    return NextResponse.json(
      { ok: false, error: "KEEP_ALIVE_API_KEY not configured" },
      { status: 500 },
    )
  }

  const providedApiKey = getProvidedApiKey(request)

  if (!providedApiKey || providedApiKey !== expectedApiKey) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({ ok: true, timestamp: new Date().toISOString() })
}