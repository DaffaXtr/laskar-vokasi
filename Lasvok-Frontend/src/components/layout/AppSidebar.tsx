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
  ListIcon,
} from "@/icons/index";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

/** Pilih menu navigation berdasarkan role pengguna */
function getNavItems(role: string): NavItem[] {
  switch (role) {
    case "Admin":
      return [
        { icon: <GridIcon className="w-5 h-5" />, name: "Dashboard Admin", path: "/dashboard/admin" },
        { icon: <GroupIcon className="w-5 h-5" />, name: "Kelola Pengguna", path: "/dashboard/admin/users" },
        { icon: <TaskIcon className="w-5 h-5" />, name: "Kelola Tugas", path: "/dashboard/admin/tasks" },
        { icon: <ListIcon className="w-5 h-5" />, name: "Pengumuman", path: "/dashboard/admin/announcements" },
      ];
    case "Mahasiswa":
    case "Mhs":
      return [
        { icon: <GridIcon className="w-5 h-5" />, name: "Dashboard", path: "/dashboard/mahasiswa" },
        { icon: <TaskIcon className="w-5 h-5" />, name: "Daftar Tugas", path: "/tasks" },
      ];
    case "Siber":
      return [
        { icon: <GridIcon className="w-5 h-5" />, name: "Panel Siber", path: "/dashboard/siber" },
      ];
    case "PK":
      return [
        { icon: <GridIcon className="w-5 h-5" />, name: "Panel PK", path: "/dashboard/pk" },
      ];
    default:
      return [];
  }
}

const sharedItems: NavItem[] = [
  {
    icon: <UserCircleIcon className="w-5 h-5" />,
    name: "Pengaturan & Profil",
    path: "/dashboard/settings",
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user } = useAuthStore();
  const pathname = usePathname();

  // Fallback role detection from URL for bypass/offline mode
  let roleFromPath = "Mahasiswa";
  if (pathname.includes("/admin")) roleFromPath = "Admin";
  else if (pathname.includes("/siber")) roleFromPath = "Siber";
  else if (pathname.includes("/pk")) roleFromPath = "PK";

  const userRoleName = user?.role ? (typeof user.role === "object" ? user.role.name : user.role) : null;
  const activeRole = userRoleName ?? roleFromPath;
  const navItems = getNavItems(activeRole);

  const [openSubmenu, setOpenSubmenu] = useState<{ type: string; index: number } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  useEffect(() => {
    let matched = false;
    ["main", "shared"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : sharedItems;
      items.forEach((nav, index) => {
        if (nav.subItems?.some((sub) => isActive(sub.path))) {
          setOpenSubmenu({ type: menuType, index });
          matched = true;
        }
      });
    });
    if (!matched) setOpenSubmenu(null);
  }, [pathname, isActive, user]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prev) => ({ ...prev, [key]: subMenuRefs.current[key]?.scrollHeight || 0 }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: string) => {
    setOpenSubmenu((prev) =>
      prev && prev.type === menuType && prev.index === index ? null : { type: menuType, index }
    );
  };

  const showLabel = isExpanded || isHovered || isMobileOpen;

  const renderMenuItems = (items: NavItem[], menuType: string) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${openSubmenu?.type === menuType && openSubmenu?.index === index
                ? "menu-item-active"
                : "menu-item-inactive"
                } cursor-pointer ${!showLabel ? "lg:justify-center" : "lg:justify-start"}`}
            >
              <span className={openSubmenu?.type === menuType && openSubmenu?.index === index
                ? "menu-item-icon-active" : "menu-item-icon-inactive"}
              >
                {nav.icon}
              </span>
              {showLabel && <span className="menu-item-text">{nav.name}</span>}
              {showLabel && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "rotate-180 text-brand-500" : ""
                    }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                href={nav.path}
                className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                  }`}
              >
                <span className={isActive(nav.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
                  {nav.icon}
                </span>
                {showLabel && <span className="menu-item-text truncate">{nav.name}</span>}
              </Link>
            )
          )}

          {nav.subItems && showLabel && (
            <div
              ref={(el) => { subMenuRefs.current[`${menuType}-${index}`] = el; }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height: openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? `${subMenuHeight[`${menuType}-${index}`]}px` : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((sub) => (
                  <li key={sub.name}>
                    <Link
                      href={sub.path}
                      className={`menu-dropdown-item ${isActive(sub.path) ? "menu-dropdown-item-active" : "menu-dropdown-item-inactive"
                        }`}
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"
        } ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Brand Logo */}
      <div className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
        <Link href="/" className="flex items-center gap-2">
          {showLabel ? (
            <span className="text-lg font-semibold text-gray-800 dark:text-white tracking-wide">
              SIMO <span className="text-brand-500">Lasvok</span>
            </span>
          ) : (
            <span className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              S
            </span>
          )}
        </Link>
      </div>

      {/* Nav scroll area */}
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            {/* Main menu */}
            <div>
              <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}>
                {showLabel ? "Menu Utama" : <HorizontaLDots />}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>

            {/* Shared/Account menu */}
            <div>
              <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}>
                {showLabel ? "Akun" : <HorizontaLDots />}
              </h2>
              {renderMenuItems(sharedItems, "shared")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
