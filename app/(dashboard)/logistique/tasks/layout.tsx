"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TasksLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    { name: "Kanban Board", href: "/logistique/tasks/kanban" },
    { name: "List View", href: "/logistique/tasks/list" },
  ];

  return (
    // زدنا bg-slate-50 و dark:bg-[#121926] باش نضمنوا تناسق الألوان
    <div className="mx-auto max-w-7xl min-h-screen transition-colors duration-300">
      
      {/* 1. Tabs Navigation - رديناها أرق وأخف كيف الـ Capture */}
      <div className="mb-6 flex items-center border-b border-slate-200 dark:border-white/10">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`pb-3 px-6 text-sm font-bold transition-all ${
              pathname === tab.href
                ? "border-b-2 border-blue-600 text-blue-600 dark:text-blue-400"
                : "text-slate-500 dark:text-slate-400 hover:text-blue-600"
            }`}
          >
            {tab.name}
          </Link>
        ))}
      </div>

      {/* 2. Content Area */}
      <div className="animate-fadeIn">
        {children}
      </div>
    </div>
  );
}