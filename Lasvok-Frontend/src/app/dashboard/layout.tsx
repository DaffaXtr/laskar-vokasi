"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";
import AppSidebar from "@/components/layout/AppSidebar";
import AppHeader from "@/components/layout/AppHeader";
import Backdrop from "@/components/layout/Backdrop";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const { user } = useAuthStore();

  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
      ? "lg:ml-[290px]"
      : "lg:ml-[80px]";

  if (!user) return null;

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
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  // Client-side route protection and onboarding flow checks
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (user && user.role === "Mhs") {
      if (user.is_first_login) {
        router.push("/auth/reset-password");
      } else if (!user.is_profile_complete) {
        router.push("/auth/complete-profile");
      }
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || !user) return null;

  // Prevent rendering dashboard content if student onboarding is not finished
  if (user.role === "Mhs" && (user.is_first_login || !user.is_profile_complete)) {
    return null;
  }

  return (
    <SidebarProvider>
      <DashboardContent>{children}</DashboardContent>
    </SidebarProvider>
  );
}
