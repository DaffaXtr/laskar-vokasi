import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { evaluateRoutePermission } from "@/lib/auth/guard";
import { User } from "@/lib/api/types";

// Helper sederhana untuk mendekode payload JWT di tingkat Edge (Proxy) tanpa dependensi Node.js
function decodeJwtPayload(token: string): any {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = atob(base64);
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

/**
 * Konvensi Next.js 16 menggantikan middleware dengan fungsi proxy
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Lewati file statis, API routes, dan aset _next secara langsung
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // SEMENTARA: Bypass redirect proxy untuk mempermudah review UI Slicing secara langsung dari URL
  return NextResponse.next();

  // Ambil token dari cookie (diatur saat login sukses di sisi client)
  const token = request.cookies.get("access_token")?.value;
  let user: User | null = null;

  if (token) {
    const decoded = decodeJwtPayload(token);
    // Jika token valid dan belum kedaluwarsa
    if (decoded && decoded.exp * 1000 > Date.now()) {
      user = decoded.user as User;
    }
  }

  // Evaluasi perizinan akses rute menggunakan guard terpusat
  const decision = evaluateRoutePermission(user, pathname);

  if (decision.action === "redirect" && decision.destination) {
    const redirectUrl = new URL(decision.destination, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

// Konfigurasikan path mana saja yang akan diproses oleh proxy ini
export const config = {
  matcher: [
    /*
     * Cocokkan semua request path kecuali yang mengandung:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
