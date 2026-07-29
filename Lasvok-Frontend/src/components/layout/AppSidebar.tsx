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
        { icon: <GridIcon className="w-6 h-6" />, name: "Dashboard Admin", path: "/dashboard/admin" },
        { icon: <GroupIcon className="w-6 h-6" />, name: "Kelola Pengguna", path: "/dashboard/admin/users" },
        { icon: <TaskIcon className="w-6 h-6" />, name: "Kelola Tugas", path: "/dashboard/admin/tasks" },
        { icon: <ListIcon className="w-6 h-6" />, name: "Pengumuman", path: "/dashboard/admin/announcements" },
      ];
    case "Mahasiswa":
    case "Mhs":
      return [
        { icon: <GridIcon className="w-6 h-6" />, name: "Dashboard", path: "/dashboard/mahasiswa" },
        { icon: <TaskIcon className="w-6 h-6" />, name: "Daftar Tugas", path: "/tasks" },
      ];
    case "Siber":
      return [
        { icon: <GridIcon className="w-6 h-6" />, name: "Panel Siber", path: "/dashboard/siber" },
      ];
    case "PK":
      return [
        { icon: <GridIcon className="w-6 h-6" />, name: "Panel PK", path: "/dashboard/pk" },
      ];
    default:
      return [];
  }
}

const sharedItems: NavItem[] = [
  {
    icon: <UserCircleIcon className="w-6 h-6" />,
    name: "Pengaturan & Profil",
    path: "/dashboard/settings",
  },
];

/** Placeholder brand emblem — swap for the real Laskar Vokasi logo asset when available */
const BrandEmblem = ({ className = "" }: { className?: string }) => (
  <img
    src="/images/logo-emblem.png"
    className={className}
    alt="Laskar Vokasi Emblem"
  />
);

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user, isInitialized } = useAuthStore();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fallback role detection from URL for bypass/offline mode
  let roleFromPath = "Mahasiswa";
  if (pathname.includes("/admin")) roleFromPath = "Admin";
  else if (pathname.includes("/siber")) roleFromPath = "Siber";
  else if (pathname.includes("/pk")) roleFromPath = "PK";

  const userRoleName = (mounted && isInitialized && user?.role)
    ? (typeof user.role === "object" ? user.role.name : user.role)
    : null;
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

  // Expanded (rail hovered/pinned/open on mobile) vs the collapsed icon-rail state
  const showLabel = isExpanded || isHovered || isMobileOpen;

  const renderGroupLabel = (label: string) => (
    <h2
      className={`mb-3 text-[11px] font-bold uppercase tracking-wide sidebar-figma-label ${showLabel ? "text-left px-2" : "text-center"
        }`}
    >
      {label}
    </h2>
  );

  const renderMenuItems = (items: NavItem[], menuType: string) => (
    <ul className={`flex flex-col gap-2 ${showLabel ? "" : "items-center"}`}>
      {items.map((nav, index) => {
        const submenuActive =
          openSubmenu?.type === menuType && openSubmenu?.index === index;
        const active = nav.path ? isActive(nav.path) : submenuActive;

        const itemBaseClasses = showLabel
          ? "relative flex items-center gap-4 rounded-lg pl-5 pr-4 py-3 transition-colors"
          : "relative flex items-center justify-center rounded-xl w-14 h-14 transition-colors";

        const itemStateClasses = active
          ? "menu-item-figma-active"
          : "menu-item-figma-inactive";

        const iconClasses = active
          ? "menu-item-figma-icon-active"
          : "menu-item-figma-icon-inactive";

        return (
          <li key={nav.name} className="w-full flex flex-col items-center">
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={`group cursor-pointer ${itemBaseClasses} ${itemStateClasses} ${showLabel ? "w-full" : ""
                  }`}
              >
                {active && <span className="menu-item-figma-active-bar" />}
                <span className={iconClasses}>{nav.icon}</span>
                {showLabel && <span className="text-[15px] font-medium">{nav.name}</span>}
                {showLabel && (
                  <ChevronDownIcon
                    className={`ml-auto w-4 h-4 transition-transform duration-200 ${submenuActive ? "rotate-180" : ""
                      }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  href={nav.path}
                  className={`group ${itemBaseClasses} ${itemStateClasses} ${showLabel ? "w-full" : ""
                    }`}
                >
                  {active && <span className="menu-item-figma-active-bar" />}
                  <span className={iconClasses}>{nav.icon}</span>
                  {showLabel && <span className="truncate text-[15px] font-medium">{nav.name}</span>}
                </Link>
              )
            )}

            {nav.subItems && showLabel && (
              <div
                ref={(el) => { subMenuRefs.current[`${menuType}-${index}`] = el; }}
                className="w-full overflow-hidden transition-all duration-300"
                style={{
                  height: submenuActive ? `${subMenuHeight[`${menuType}-${index}`]}px` : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {nav.subItems.map((sub) => (
                    <li key={sub.name}>
                      <Link
                        href={sub.path}
                        className={`menu-dropdown-item ${isActive(sub.path)
                          ? "bg-spartan-gold/10 text-spartan-gold-light font-semibold"
                          : "text-spartan-cream/70 hover:text-spartan-cream hover:bg-white/5"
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
        );
      })}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 left-0 text-spartan-cream h-screen transition-all duration-300 ease-in-out z-50 ${showLabel ? "" : "sidebar-figma-bg-closed"
        } ${isExpanded || isMobileOpen ? "w-[256px]" : isHovered ? "w-[256px]" : "w-[80px]"} ${isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      style={{ backgroundColor: '#362E25' }}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Flag Graphic Layers — clean solid gradient matching the header */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          clipPath: "polygon(1% 0%, 99% 0%, 99% 90.2%, 50.5% 99.7%, 2% 90.2%)"
        }}
      >
        <div
          className="absolute inset-0 w-full h-full"
          style={{ background: 'linear-gradient(180deg, #2B1D16, #241B17)' }}
        />
      </div>

      {/* Flag gold border frame SVG */}
      <img
        src="/images/flag-raw.svg"
        className="absolute inset-0 w-full h-full pointer-events-none object-fill"
        alt=""
      />

      {/* Gold corner bracket, top-left (open state only, matches figma frame) */}
      {showLabel && <div className="sidebar-topbar-corner-left z-20" />}

      {/* Content layer, above the background/frame/texture */}
      <div className={`relative z-10 flex flex-col h-full ${showLabel ? "px-4" : "px-0"}`}>
        {/* Brand Logo */}
        <div
          className={`flex items-center py-8 ${showLabel ? "justify-start gap-3 px-2" : "justify-center"
            }`}
        >
          <Link href="/" className="flex items-center gap-3">
            <BrandEmblem className={showLabel ? "h-11 w-[30px] shrink-0" : "h-9 w-6 shrink-0"} />
            {showLabel && (
              // Tanpa tracking: letter-spacing tambahan memutus ligatur Tropika.
              <span className="font-tropika text-[22px] leading-6 text-white">
                LASKAR
                <br />
                <span className="text-spartan-gold-light">VOKASI</span>
              </span>
            )}
          </Link>
        </div>

        {/* Nav scroll area */}
        <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar pb-12">
          <nav className="mb-6">
            <div className="flex flex-col gap-8">
              {/* Main menu */}
              <div>
                {renderGroupLabel(showLabel ? "Menu Utama" : "Main")}
                {renderMenuItems(navItems, "main")}
              </div>

              {/* Shared/Account menu */}
              <div>
                {renderGroupLabel("Akun")}
                {renderMenuItems(sharedItems, "shared")}
              </div>
            </div>
          </nav>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;