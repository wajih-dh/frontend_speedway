"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/context/SidebarContext";
import SidebarWidget from "./SidebarWidget";


import {
  BoxCubeIcon,
  CalenderIcon,
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PlugInIcon,
  TableIcon,
  UserCircleIcon,
} from "./icons/index"; 

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  { icon: <GridIcon />, name: "Dashboard", path: "/" },
  { icon: <PieChartIcon />, name: "Live Tracking", path: "/live-tracking" },
  {
    icon: <UserCircleIcon />,
    name: "RH",
    subItems: [
      { name: "Employés", path: "/rh/employees" },
      { name: "Congés", path: "/rh/conges" },
    ],
  },
];

const othersItems: NavItem[] = [
  { icon: <ListIcon />, name: "Facturation", path: "/billing" },
  { icon: <PlugInIcon />, name: "Paramètres", path: "/settings" },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const [openSubmenu, setOpenSubmenu] = useState<{type: string, index: number} | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu(prev => (prev?.index === index && prev?.type === menuType) ? null : { type: menuType, index });
  };

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isHovered || isMobileOpen ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
        <Link href="/">
          <span className="text-xl font-bold text-blue-600">
            {isExpanded || isHovered ? "OmniConnect" : "OC"}
          </span>
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto no-scrollbar flex-1">
        <nav className="mb-6">
           {/* Rendering Menu Items */}
           <ul className="flex flex-col gap-4">
              {navItems.map((nav, index) => (
                <li key={nav.name}>
                  <Link href={nav.path || "#"} className={`flex items-center gap-3 p-3 rounded-lg ${isActive(nav.path!) ? "bg-blue-50 text-blue-600" : "text-gray-500"}`}>
                    {nav.icon}
                    {(isExpanded || isHovered) && <span>{nav.name}</span>}
                  </Link>
                </li>
              ))}
           </ul>
        </nav>
        {(isExpanded || isHovered) && <SidebarWidget />}
      </div>
    </aside>
  );
};

export default AppSidebar;