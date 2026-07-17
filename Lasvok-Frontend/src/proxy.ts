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

  // Ambil token dari cookie
  const token = request.cookies.get("token")?.value;
  let user: User | null = null;

  if (token === "mock-access-token") {
    // Mode Bypass / Dev Mode: Dapatkan peran mock dari pathname, atau gunakan default
    let computedRole: any = "Mhs";
    if (pathname.includes("/admin")) {
      computedRole = "Admin";
    } else if (pathname.includes("/siber")) {
      computedRole = "Siber";
    } else if (pathname.includes("/pk")) {
      computedRole = "PK";
    }

    // Tentukan onboarding flags berdasarkan peran mock untuk mempermudah testing halaman onboarding
    user = {
      id: 101,
      nim: "23/412345/SV/10203",
      name: "Reviewer (Bypass Mode)",
      role_id: 1,
      role: { id: 1, name: computedRole as any },
      is_first_login: pathname.includes("change-password"),
      is_profile_complete: !pathname.includes("complete-profile"),
      created_at: "",
      updated_at: "",
    };
  } else if (token) {
    const decoded = decodeJwtPayload(token);
    // Jika token valid dan belum kedaluwarsa
    if (decoded && decoded.exp * 1000 > Date.now()) {
      const roleName = decoded.role_name === "Mahasiswa" ? "Mhs" : decoded.role_name;
      user = {
        id: Number(decoded.user_id),
        nim: decoded.nim,
        name: decoded.name || decoded.nama || "User",
        role_id: decoded.role_id || 0,
        role: { id: decoded.role_id || 0, name: roleName as any },
        is_first_login: decoded.is_first_login,
        is_profile_complete: decoded.is_profile_complete,
        created_at: "",
        updated_at: "",
      };
    }
  }

  // Evaluasi perizinan rute
  const decision = evaluateRoutePermission(user, pathname);

  if (decision.action === "redirect" && decision.destination) {
    // Alihkan ke URL tujuan
    return NextResponse.redirect(new URL(decision.destination, request.url));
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
