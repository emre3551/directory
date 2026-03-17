import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // 🔥 KRİTİK: static dosyaları bypass et
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  const session = req.cookies.get("session")?.value

  // login sayfasına erişim serbest
  if (pathname === "/login") {
    return NextResponse.next()
  }

  // session yoksa login'e at
  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
}