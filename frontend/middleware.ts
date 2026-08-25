import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const AUTH_COOKIE_NAME = "mpfitness_token"
const ADMIN_ROLE = "ADMIN"

function decodeBase64Url(value: string): string | null {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")
    return atob(padded)
  } catch {
    return null
  }
}

function getRoleFromJwt(token: string): string | null {
  const [, payload] = token.split(".")
  if (!payload) {
    return null
  }

  const decodedPayload = decodeBase64Url(payload)
  if (!decodedPayload) {
    return null
  }

  try {
    const parsedPayload = JSON.parse(decodedPayload) as { role?: string }
    return parsedPayload.role ?? null
  } catch {
    return null
  }
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
  const hasToken = !!token

  if (pathname.startsWith("/admin") && !hasToken) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("next", `${pathname}${search}`)
    return NextResponse.redirect(loginUrl)
  }

  if (pathname.startsWith("/admin") && token) {
    const role = getRoleFromJwt(token)

    if (role !== ADMIN_ROLE) {
      return NextResponse.redirect(new URL("/403", request.url))
    }

  }

  if ((pathname === "/login" || pathname === "/registro") && hasToken) {
    const homeUrl = new URL("/", request.url)
    return NextResponse.redirect(homeUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/registro"],
}
