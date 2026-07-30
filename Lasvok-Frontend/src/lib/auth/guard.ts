import { User, UserRole } from "@/lib/api/types";

/** Extract role name string from either a role object {id, name} or legacy string */
function getRoleName(role: any): UserRole {
  if (!role) return "Mahasiswa";
  if (typeof role === "object") return role.name as UserRole;
  return role as UserRole;
}

// Rute yang dapat diakses tanpa login sama sekali
export const PUBLIC_ROUTES = [
  "/",
  "/about-lasvok",
  "/signin",
  "/change-password",
  "/complete-profile",
  "/unauthorized"
];

// Rute yang mewajibkan proses onboarding selesai
export const ONBOARDING_ROUTES = {
  RESET_PASSWORD: "/change-password",
  COMPLETE_PROFILE: "/complete-profile",
};

// Pemetaan Hak Akses Dashboard Berdasarkan Peran (Role-Based Access Control)
export const ROLE_DASHBOARDS: Record<string, string> = {
  Admin: "/dashboard/admin",
  Siber: "/dashboard/siber",
  PK: "/dashboard/pk",
  Mhs: "/dashboard/mahasiswa",
  Mahasiswa: "/dashboard/mahasiswa",
};

// Rute yang diperbolehkan diakses berdasarkan Role
export const ROLE_ROUTE_PREFIXES: Record<string, string[]> = {
  Admin: ["/dashboard/admin", "/admin"],
  Siber: ["/dashboard/siber", "/siber"],
  PK: ["/dashboard/pk", "/pk"],
  Mhs: ["/dashboard/mahasiswa", "/mahasiswa", "/tasks"],
  Mahasiswa: ["/dashboard/mahasiswa", "/mahasiswa", "/tasks"],
};

/**
 * Menentukan target rute pengalihan (redirection) berdasarkan status onboarding pengguna.
 * Alur berantai: is_first_login -> Paksa Reset Password -> is_profile_complete -> Lengkapi Profil -> Dashboard Sesuai Role.
 * 
 * @param user Objek pengguna saat ini
 * @returns string URL path tujuan redirect, atau null jika status valid/aman.
 */
export function getOnboardingRedirectPath(user: User): string | null {
  // Hanya mahasiswa (Mhs) yang diwajibkan mengikuti alur onboarding berantai ini
  if (getRoleName(user.role) !== "Mhs" && getRoleName(user.role) !== "Mahasiswa") {
    return null;
  }

  // 1. Cek jika ini login pertama kali (wajib reset password)
  if (user.is_first_login) {
    return ONBOARDING_ROUTES.RESET_PASSWORD;
  }

  // 2. Cek jika profil belum lengkap (wajib melengkapi data profil)
  if (!user.is_profile_complete) {
    return ONBOARDING_ROUTES.COMPLETE_PROFILE;
  }

  return null;
}

/**
 * Memvalidasi apakah user memiliki akses ke halaman tertentu berdasarkan peran mereka.
 * 
 * @param role Peran pengguna (Admin | Siber | PK | Mhs)
 * @param currentPath Path halaman yang diakses
 * @returns boolean true jika diizinkan, false jika dilarang
 */
export function checkRoleRouteAccess(role: UserRole, currentPath: string): boolean {
  const allowedPrefixes = ROLE_ROUTE_PREFIXES[role] || [];

  // Rute umum dashboard global yang diizinkan untuk semua pengguna login
  if (currentPath === "/dashboard" || currentPath.startsWith("/dashboard/settings")) {
    return true;
  }

  // Cek apakah path saat ini berawalan dari salah satu rute yang diizinkan untuk role ini
  return allowedPrefixes.some((prefix) => currentPath.startsWith(prefix));
}

/**
 * Menentukan keputusan routing lengkap (gabungan Onboarding & RBAC) untuk memandu Middleware / Client-side Guard.
 * 
 * @param user Objek user (jika terautentikasi)
 * @param currentPath Path yang sedang dituju oleh user
 * @returns { action: 'redirect' | 'allow', destination?: string } Keputusan alur navigasi
 */
export function evaluateRoutePermission(
  user: User | null,
  currentPath: string
): { action: "redirect" | "allow"; destination?: string } {
  // 1. Jika rute adalah rute publik
  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => currentPath === route || currentPath.startsWith("/assets")
  );

  // Jika belum login
  if (!user) {
    if (isPublicRoute) {
      return { action: "allow" };
    }
    // Jika rute privat tapi belum login, lempar ke signin
    return { action: "redirect", destination: "/signin" };
  }

  // Jika sudah login tapi mengakses halaman login/landing, alihkan ke dashboard role masing-masing
  if (currentPath === "/signin") {
    const onboardingRedirect = getOnboardingRedirectPath(user);
    if (onboardingRedirect) {
      return { action: "redirect", destination: onboardingRedirect };
    }
    return { action: "redirect", destination: ROLE_DASHBOARDS[getRoleName(user.role)] };
  }

  // 2. Evaluasi Onboarding Berantai (khusus mahasiswa)
  const onboardingRedirect = getOnboardingRedirectPath(user);
  if (onboardingRedirect) {
    // Jika user sedang berada di halaman onboarding yang benar, izinkan
    if (currentPath === onboardingRedirect) {
      return { action: "allow" };
    }
    // Jika user di halaman onboarding lain atau halaman dashboard, paksa ke onboarding yang sesuai
    const isOnboardingPath = Object.values(ONBOARDING_ROUTES).includes(currentPath);
    if (isOnboardingPath || currentPath.startsWith("/dashboard") || currentPath.startsWith("/tasks")) {
      return { action: "redirect", destination: onboardingRedirect };
    }
  }

  // Jika user sudah menyelesaikan onboarding tapi masih mencoba mengakses halaman onboarding secara manual,
  // kembalikan ke dashboard yang sesuai.
  const isOnboardingPage = Object.values(ONBOARDING_ROUTES).includes(currentPath);
  if (isOnboardingPage && !onboardingRedirect) {
    return { action: "redirect", destination: ROLE_DASHBOARDS[getRoleName(user.role)] };
  }

  // 3. Evaluasi RBAC (Role-Based Access Control)
  // Hanya jika rute yang dituju bertipe rute privat (dashboard/menu)
  if (currentPath.startsWith("/dashboard") || currentPath.startsWith("/admin") || currentPath.startsWith("/siber") || currentPath.startsWith("/pk") || currentPath.startsWith("/tasks")) {
    const hasAccess = checkRoleRouteAccess(getRoleName(user.role), currentPath);
    if (!hasAccess) {
      return { action: "redirect", destination: "/unauthorized" };
    }
  }

  return { action: "allow" };
}
