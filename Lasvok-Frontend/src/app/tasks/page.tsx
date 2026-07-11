"use client";

import { useTaskStore } from "@/store/taskStore";
import { useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";
import AppSidebar from "@/components/layout/AppSidebar";
import AppHeader from "@/components/layout/AppHeader";
import Backdrop from "@/components/layout/Backdrop";

function TasksContent() {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const { tasks, fetchTasks, isLoading } = useTaskStore();

  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
      ? "lg:ml-[290px]"
      : "lg:ml-[80px]";

  useEffect(() => {
    fetchTasks().catch(() => { });
  }, [fetchTasks]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans flex">
      <AppSidebar />
      <Backdrop />
      <div className={`flex-1 transition-all duration-300 ease-in-out ${mainContentMargin} flex flex-col min-w-0`}>
        <AppHeader />
        <main className="p-6 md:p-8 flex-1 space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">
              Daftar Penugasan
            </h1>
            <p className="text-neutral-400 text-sm mt-1.5 max-w-xl">
              Kerjakan seluruh tugas-tugas ospek di bawah ini dan kumpulkan berkas penyelesaian Anda tepat waktu.
            </p>
          </div>

          {isLoading ? (
            <div className="text-brand-gold text-sm animate-pulse py-6">Membuat daftar tugas...</div>
          ) : tasks.length === 0 ? (
            <div className="border border-brand-sand/15 bg-neutral-900/30 p-8 rounded-xl text-center text-neutral-400 text-sm">
              Tidak ada tugas aktif saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tasks.map((task) => (
                <div key={task.id} className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl flex flex-col justify-between space-y-4 hover:border-brand-gold/30 transition">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-gold bg-brand-gold/10 px-2.5 py-1 rounded-full">
                      Tugas Ospek
                    </span>
                    <h3 className="text-lg font-bold text-white pt-1">{task.title}</h3>
                    <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                      {task.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500 font-bold uppercase tracking-wide">Tenggat</span>
                      <span className="text-brand-orange font-bold">
                        {new Date(task.deadline).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <Link
                      href={`/tasks/${task.id}`}
                      className="block text-center w-full py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition"
                    >
                      Lihat Detail & Upload
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) return null;

  return (
    <SidebarProvider>
      <TasksContent />
    </SidebarProvider>
  );
}
