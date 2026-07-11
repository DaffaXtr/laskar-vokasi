"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { useAuthStore } from "@/store/authStore";

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuthStore();

  function toggleDropdown(e: React.MouseEvent<HTMLButtonElement, MouseEvent>) {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center text-neutral-300 hover:text-white dropdown-toggle"
      >
        <span className="mr-3 overflow-hidden rounded-full h-10 w-10 border border-brand-sand/20">
          <Image
            width={40}
            height={40}
            src={user.pas_foto || "/images/user/owner.jpg"}
            alt={user.nama}
            className="object-cover h-full w-full"
            onError={(e) => {
              // fallback image if path is wrong or missing
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100";
            }}
          />
        </span>

        <span className="hidden sm:block mr-2 font-medium text-sm text-neutral-200">
          {user.nama}
        </span>

        <svg
          className={`stroke-neutral-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
            }`}
          width="16"
          height="16"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.3125 8.65625L9 13.3437L13.6875 8.65625"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-3 flex w-60 flex-col rounded-xl border border-brand-sand/15 bg-neutral-900 p-3 shadow-2xl"
      >
        <div className="px-3 py-2 border-b border-white/10 pb-3 mb-2">
          <span className="block font-semibold text-white text-sm">
            {user.nama}
          </span>
          <span className="block text-xs text-neutral-400 mt-0.5">
            NIM: {user.nim} | Role: {user.role}
          </span>
        </div>

        <ul className="flex flex-col gap-1 pb-1">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              href="/dashboard/settings"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-neutral-300 rounded-lg hover:bg-neutral-800 hover:text-white transition"
            >
              Pengaturan & Profil
            </DropdownItem>
          </li>
        </ul>

        <button
          onClick={() => {
            closeDropdown();
            logout();
          }}
          className="flex w-full items-center gap-3 px-3 py-2 mt-2 text-sm font-medium text-red-400 rounded-lg hover:bg-red-500/10 hover:text-red-300 transition text-left"
        >
          Keluar (Logout)
        </button>
      </Dropdown>
    </div>
  );
}
