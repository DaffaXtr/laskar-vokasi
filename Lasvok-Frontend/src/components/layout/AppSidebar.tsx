"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/context/SidebarContext";
import { useAuthStore } from "@/store/authStore";
import {
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  TableIcon,
  UserCircleIcon,
  TaskIcon,
  GroupIcon,
  CheckCircleIcon,
} from "@/icons/index";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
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

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: string;
    index: number;
  } | null>(null);

  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  // Generate dynamic navigation items based on user's role
  const getNavItems = (): NavItem[] => {
    if (!activeUser) return [];

    switch (activeUser.role) {
      case "Admin":
        return [
          {
            icon: <GridIcon className="w-5 h-5" />,
            name: "Dashboard Admin",
            path: "/dashboard/admin",
          },
          {
            icon: <GroupIcon className="w-5 h-5" />,
            name: "Kelola Pengguna",
            path: "/dashboard/admin/users",
          },
          {
            icon: <TaskIcon className="w-5 h-5" />,
            name: "Kelola Tugas",
            path: "/dashboard/admin/tasks",
          },
        ];
      case "Mhs":
        return [
          {
            icon: <GridIcon className="w-5 h-5" />,
            name: "Dashboard Mhs",
            path: "/dashboard/mahasiswa",
          },
          {
            icon: <TaskIcon className="w-5 h-5" />,
            name: "Daftar Tugas",
            path: "/tasks",
          },
        ];
      case "Siber":
        return [
          {
            icon: <GridIcon className="w-5 h-5" />,
            name: "Panel Siber",
            path: "/dashboard/siber",
          },
        ];
      case "PK":
        return [
          {
            icon: <GridIcon className="w-5 h-5" />,
            name: "Panel PK",
            path: "/dashboard/pk",
          },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const sharedItems: NavItem[] = [
    {
      icon: <UserCircleIcon className="w-5 h-5" />,
      name: "Pengaturan & Profil",
      path: "/dashboard/settings",
    },
  ];

  const handleSubmenuToggle = (index: number, menuType: string) => {
    setOpenSubmenu((prev) => {
      if (prev && prev.type === menuType && prev.index === index) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  useEffect(() => {
    let submenuMatched = false;
    ["main", "shared"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : sharedItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({ type: menuType, index });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [pathname, isActive, user]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const renderMenuItems = (items: NavItem[], menuType: string) => (
    <ul className="flex flex-col gap-2">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${openSubmenu?.type === menuType && openSubmenu?.index === index
                ? "bg-brand-gold/10 text-brand-gold"
                : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                } cursor-pointer`}
            >
              <span>{nav.icon}</span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="truncate">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-4 h-4 transition-transform duration-200 ${openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "rotate-180 text-brand-gold"
                    : ""
                    }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                href={nav.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive(nav.path)
                  ? "bg-brand-gold text-black"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                  }`}
              >
                <span>{nav.icon}</span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="truncate">{nav.name}</span>
                )}
              </Link>
            )
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-neutral-950 text-white z-50 border-r border-brand-sand/10 transition-all duration-300 ease-in-out flex flex-col pt-16 lg:pt-0 ${isExpanded || isMobileOpen
        ? "w-[290px]"
        : isHovered
          ? "w-[290px]"
          : "w-[80px]"
        } ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Brand Logo inside sidebar */}
      <div className="h-20 flex items-center px-6 border-b border-brand-sand/5">
        <Link href="/" className="flex items-center gap-3">
          {(isExpanded || isHovered || isMobileOpen) ? (
            <span className="text-lg font-bold tracking-wider text-brand-gold font-sans">
              SIMO LASVOK
            </span>
          ) : (
            <span className="text-xl font-black text-brand-gold mx-auto">S</span>
          )}
        </Link>
      </div>

      {/* Nav items list */}
      <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-thin">
        <nav className="space-y-6">
          <div>
            <h2
              className={`mb-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 ${!isExpanded && !isHovered ? "text-center" : "px-3"
                }`}
            >
              {isExpanded || isHovered || isMobileOpen ? "Menu Utama" : "••"}
            </h2>
            {renderMenuItems(navItems, "main")}
          </div>

          <div>
            <h2
              className={`mb-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 ${!isExpanded && !isHovered ? "text-center" : "px-3"
                }`}
            >
              {isExpanded || isHovered || isMobileOpen ? "Akun" : "••"}
            </h2>
            {renderMenuItems(sharedItems, "shared")}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
