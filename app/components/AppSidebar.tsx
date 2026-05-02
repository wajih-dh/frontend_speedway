"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/context/SidebarContext";
import { 
  LayoutDashboard, Monitor, Users, FileText, 
  Box, ChevronDown, Settings, Calendar 
} from "lucide-react";

const navItems = [
  { icon: <LayoutDashboard size={22} />, name: "Dashboard", path: "/dashboard" },
  { icon: <Monitor size={22} />, name: "Agent & Pointage", path: "/agent" },
  { icon: <Calendar size={22} />, name: "Calendrier", path: "/calendar" },
  {
    icon: <Users size={22} />,
    name: "Ressources Humaines",
    subItems: [
      { name: "Profils & Contrats", path: "/rh/profils" },
      { name: "Indemnités", path: "/rh/indemnites" },
      { name: "Congés", path: "/rh/conges" },
    ],
  },
  {
    icon: <FileText size={22} />,
    name: "Facturation (ERP)",
    subItems: [
      { name: "Invoice Builder", path: "/rh/facturation/builder" },
      { name: "Historique", path: "/rh/facturation/history" },
    ],
  },
  {
    icon: <Box size={22} />,
    name: "Projets", 
    subItems: [
      { name: "Liste des Projets", path: "/logistique/projects" },
      { name: "Tasks View (List)", path: "/logistique/tasks/list" },
      { name: "Kanban Board", path: "/logistique/tasks/kanban" },
    ],
  },
];

const AppSidebar = () => {
  const { isExpanded, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const showFullSidebar = isExpanded || isHovered;

  useEffect(() => {
    const checkPath = () => {
      navItems.forEach(item => {
        if (item.subItems?.some(sub => pathname === sub.path || pathname.startsWith(sub.path))) {
          setOpenSubmenu(item.name);
        }
      });
    };
    checkPath();
  }, [pathname]);

  const handleToggle = (e: React.MouseEvent, name: string) => {
    e.preventDefault();
    setOpenSubmenu(prev => (prev === name ? null : name));
  };

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      // Sidebar: Abyedh f-el light / Akhel (black) f-el dark
      className={`sticky top-0 h-screen border-r transition-all duration-300 shrink-0 flex flex-col
        bg-white dark:bg-black border-slate-200 dark:border-white/10
        ${showFullSidebar ? "w-[280px]" : "w-[80px]"}`}
    >
      {/* Logo - Background Orange */}
      <Link href="/dashboard" className="p-6 mb-4 flex items-center gap-3 cursor-pointer shrink-0">
        <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-orange-500/20 shrink-0">
          OC
        </div>
        {showFullSidebar && (
          <span className="text-xl font-bold text-slate-900 dark:text-white truncate tracking-tight">
            SpeedWay
          </span>
        )}
      </Link>

      {/* Navigation */}
      <div className="px-4 space-y-1.5 overflow-y-auto flex-1 no-scrollbar pb-24">
        {navItems.map((item) => {
          const hasSubItems = !!item.subItems;
          const isSubmenuOpen = openSubmenu === item.name;
          const isActive = pathname === item.path || (item.subItems?.some(sub => pathname.startsWith(sub.path)));

          return (
            <div key={item.name}>
              {hasSubItems ? (
                <div>
                  <button
                    onClick={(e) => showFullSidebar && handleToggle(e, item.name)}
                    className={`w-full flex items-center p-3 rounded-xl transition-all group
                      ${isActive 
                        ? "bg-orange-500 text-white" 
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"}`}
                  >
                    <span className={isActive ? "text-white" : "group-hover:text-orange-500 transition-colors"}>
                      {item.icon}
                    </span>
                    {showFullSidebar && (
                      <>
                        <span className="ml-4 text-sm font-semibold flex-1 text-left">{item.name}</span>
                        <ChevronDown 
                          size={16} 
                          className={`transition-transform duration-300 ${isSubmenuOpen ? "rotate-180" : ""}`} 
                        />
                      </>
                    )}
                  </button>
                  {showFullSidebar && isSubmenuOpen && (
                    <div className="mt-1 ml-9 space-y-1 border-l-2 border-slate-200 dark:border-white/5">
                      {item.subItems?.map((sub) => {
                        const isSubActive = pathname === sub.path;
                        return (
                          <Link
                            key={sub.path}
                            href={sub.path}
                            className={`block p-2 pl-4 text-sm rounded-r-lg transition-all
                              ${isSubActive 
                                ? "text-orange-500 font-bold bg-orange-50 dark:bg-orange-500/10" 
                                : "text-slate-500 dark:text-slate-400 hover:text-orange-500"}`}
                          >
                            {sub.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={item.path || "#"}
                  className={`flex items-center p-3 rounded-xl transition-all group
                    ${pathname === item.path 
                      ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30" 
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-orange-500"}`}
                >
                  <span className={pathname === item.path ? "text-white" : "group-hover:text-orange-500"}>
                    {item.icon}
                  </span>
                  {showFullSidebar && <span className="ml-4 text-sm font-semibold truncate">{item.name}</span>}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Settings - Orange Hover */}
      <div className="mt-auto p-4 border-t border-slate-200 dark:border-white/5 shrink-0 bg-transparent">
        <Link 
          href="/settings" 
          className={`flex items-center p-3 rounded-xl transition-all group
            ${pathname === "/settings" 
              ? "bg-orange-500 text-white shadow-lg" 
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-orange-500"}`}
        >
          <Settings 
            size={22} 
            className={`transition-transform duration-500 group-hover:rotate-90 ${pathname === "/settings" ? "text-white" : ""}`} 
          />
          {showFullSidebar && (
            <span className={`ml-4 text-sm font-bold truncate ${pathname === "/settings" ? "text-white" : ""}`}>
              Paramètres
            </span>
          )}
        </Link>
      </div>
    </aside>
  );
};

export default AppSidebar;