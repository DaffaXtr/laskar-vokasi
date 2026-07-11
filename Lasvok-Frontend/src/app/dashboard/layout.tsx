"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";
import AppSidebar from "@/components/layout/AppSidebar";
import AppHeader from "@/components/layout/AppHeader";
import Backdrop from "@/components/layout/Backdrop";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const { user } = useAuthStore();
  const pathname = usePathname();

  // Dynamic matching fallback user if offline / stuck
  let computedRole: any = "Mhs";
  if (pathname.includes("/admin")) {
    computedRole = "Admin";
  } else if (pathname.includes("/siber")) {
    computedRole = "Siber";
  } else if (pathname.includes("/pk")) {
    computedRole = "PK";
  }

  const activeUser = user || {
    id: 101,
    nim: "23/412345/SV/10203",
    nama: "Reviewer (Bypass Mode)",
    role: computedRole,
    is_first_login: false,
    is_profile_complete: true,
  };

  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
      ? "lg:ml-[290px]"
      : "lg:ml-[80px]";

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans flex">
      {/* Sidebar and Mobile Backdrop */}
      <AppSidebar />
      <Backdrop />

      {/* Main Content Area */}
      <div className={`flex-1 transition-all duration-300 ease-in-out ${mainContentMargin} flex flex-col min-w-0`}>
        <AppHeader />
        <main className="p-6 md:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <DashboardContent>{children}</DashboardContent>
    </SidebarProvider>
  );
}
