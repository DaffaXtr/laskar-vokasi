"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { useAuthStore } from "@/store/authStore";

const ROLE_LABELS: Record<string, string> = {
  Admin: "Admin BPI",
  Mahasiswa: "Mahasiswa",
  Mhs: "Mahasiswa",
  Siber: "Tim Siber",
  PK: "Pendamping PK",
};

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user, logout } = useAuthStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  function toggleDropdown(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  if (!mounted || !user) return null;

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white dropdown-toggle transition"
      >
        <span className="overflow-hidden rounded-full h-9 w-9 border border-gray-200 dark:border-gray-700 shrink-0">
          <img
            width={36}
            height={36}
            src={user.photo_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100"}
            alt={user.name}
            className="object-cover h-full w-full"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100";
            }}
          />
        </span>

        <span className="hidden sm:block text-theme-sm font-medium text-gray-700 dark:text-gray-300 max-w-[120px] truncate">
          {user.name}
        </span>

        <svg
          className={`stroke-gray-400 dark:stroke-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M4.3125 8.65625L9 13.3437L13.6875 8.65625" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-3 flex w-64 flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-3 shadow-theme-lg"
      >
        {/* User info */}
        <div className="px-3 py-2.5 border-b border-gray-100 dark:border-gray-800 mb-2">
          <div className="flex items-center gap-3">
            <span className="overflow-hidden rounded-full h-10 w-10 border border-gray-200 dark:border-gray-700 shrink-0">
              <img
                width={40}
                height={40}
                src={user.photo_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100"}
                alt={user.name}
                className="object-cover h-full w-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100";
                }}
              />
            </span>
            <div className="min-w-0">
              <span className="block text-theme-sm font-semibold text-gray-800 dark:text-white/90 truncate">
                {user.name}
              </span>
              <span className="block text-theme-xs text-gray-400 dark:text-gray-500 truncate">
                {user.nim} · {ROLE_LABELS[user.role?.name ?? ""] ?? user.role?.name}
              </span>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <ul className="flex flex-col gap-1 pb-2">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              href="/dashboard/settings"
              className="flex items-center gap-3 px-3 py-2 text-theme-sm font-medium text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition"
            >
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Pengaturan & Profil
            </DropdownItem>
          </li>
        </ul>

        {/* Logout */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-2">
          <button
            onClick={() => { closeDropdown(); logout(); }}
            className="flex w-full items-center gap-3 px-3 py-2 text-theme-sm font-medium text-error-600 dark:text-error-400 rounded-xl hover:bg-error-50 dark:hover:bg-error-500/10 transition text-left"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Keluar
          </button>
        </div>
      </Dropdown>
    </div>
  );
}
