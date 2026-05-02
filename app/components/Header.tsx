"use client";
import React, { useState, useEffect, useRef } from "react";
import { Search, Bell, ChevronDown, Menu, User, LogOut, Sun, Moon, CreditCard, Loader2 } from "lucide-react";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";  

interface NotificationItem {
  _id?: string;
  id?: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

interface SearchResult {
  type: string;
  title: string;
  link: string;
}

const Header = () => {
  const router = useRouter(); 
  const { isExpanded, setIsExpanded, toggleMobileMenu } = useSidebar();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const [userData, setUserData] = useState({
    full_name: "islemboulehmi",
    role: "ADMIN",
    initials: "IS",
    id: "",
    avatar_url: ""
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMounted(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const userRes = await fetch("http://127.0.0.1:8000/api/users/me", {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (userRes.ok) {
          const user = await userRes.json();
          const userId = user.id || (user._id?.$oid || user._id); 
          const userRole = user.role || "ADMIN";
          const name = user.full_name || user.name || "Utilisateur";
          
          const initials = name
            ? name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2)
            : "IS";

          setUserData({ 
            full_name: name, 
            role: userRole, 
            initials: initials, 
            id: userId,
            avatar_url: user.avatar_url || ""
          });

          if (userId) {
            const notifRes = await fetch(`http://127.0.0.1:8000/api/notifications/?user_id=${userId}&role=${userRole}`, {
              headers: { "Authorization": `Bearer ${token}` }
            });

            if (notifRes.ok) {
              const notifs = await notifRes.json();
              setNotifications(notifs);
            }
          }
        }
      } catch (error) {
        // Silently ignore network errors when backend is offline
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setIsSearching(true);
        try {
          const response = await fetch(`http://127.0.0.1:8000/api/search/?q=${searchQuery}&role=${userData.role.toLowerCase()}&user_id=${userData.id}`);
          if (response.ok) {
            const data = await response.json();
            setSearchResults(data);
            setSearchOpen(true);
          }
        } catch (err) {
          console.error("Search Error:", err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchOpen(false);
      }
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, userData.role, userData.id]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.replace("/auth/login");
  };

  if (!mounted) return null;

  return (
    <header className="flex w-full h-16 shrink-0 sticky top-0 z-50 bg-white dark:bg-black border-b border-slate-100 dark:border-white/5 transition-all duration-300">
      <div className="flex w-full items-center justify-between px-6">
        
        {/* LEFT: Menu + Badge Admin Oranger */}
        <div className="flex items-center gap-4">
          <button onClick={() => { toggleMobileMenu(); setIsExpanded(!isExpanded); }} 
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 transition-all">
            <Menu size={20} className="hover:text-[#ff5722]" />
          </button>
          <div className="hidden sm:block">
            {/* ROLE ADMIN: Oranger Glow kima sidebar */}
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#ff5722] bg-[#ff5722]/10 px-3 py-1.5 rounded-lg border border-[#ff5722]/40 shadow-[0_0_15px_rgba(255,87,34,0.25)]">
              {userData.role}
            </span>
          </div>
        </div>

        {/* 🔍 SEARCH BAR: Rigeltha bech tban (Shadow Orange + Contrast) */}
        <div ref={searchRef} className="flex-1 max-w-md mx-8 group hidden md:block relative">
          <div className="relative flex items-center bg-slate-100 dark:bg-[#111] px-4 py-2.5 rounded-2xl border border-transparent focus-within:border-[#ff5722] focus-within:shadow-[0_0_20px_rgba(255,87,34,0.2)] transition-all duration-300">
            {isSearching ? <Loader2 size={18} className="text-[#ff5722] animate-spin" /> : <Search size={18} className="text-slate-400 group-focus-within:text-[#ff5722]" />}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full bg-transparent border-none text-sm ml-3 outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-500 font-medium"
            />
          </div>

          {/* Search Dropdown */}
          {searchOpen && (
            <div className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[110] animate-in fade-in zoom-in-95">
              <div className="max-h-[300px] overflow-y-auto">
                {searchResults.length > 0 ? (
                  searchResults.map((result, idx) => (
                    <div key={idx} onClick={() => { router.push(result.link); setSearchOpen(false); setSearchQuery(""); }} 
                      className="p-4 hover:bg-[#ff5722]/5 border-b border-slate-100 dark:border-white/5 last:border-0 cursor-pointer transition-colors group/item">
                      <p className="text-sm font-bold dark:text-slate-200 group-hover/item:text-[#ff5722]">{result.title}</p>
                      <p className="text-[10px] text-[#ff5722] uppercase font-bold tracking-widest mt-1">{result.type}</p>
                    </div>
                  ))
                ) : <div className="p-6 text-center text-xs text-slate-400 uppercase tracking-widest">Aucun résultat</div>}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Actions + Profile Orange Glow */}
        <div className="flex items-center gap-3">
          
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} 
            className="h-10 w-10 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5">
            {theme === "dark" ? <Sun size={20} className="text-[#ff5722]" /> : <Moon size={20} />}
          </button>

          <div className="relative">
            <button onClick={() => { setNotifOpen(!notifOpen); setDropdownOpen(false); }} 
              className={`relative h-10 w-10 flex items-center justify-center rounded-xl transition-all ${notifOpen ? 'bg-[#ff5722]/10 text-[#ff5722]' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400'}`}>
              <Bell size={20} />
              {notifications.some(n => !n.read) && <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[#ff5722] shadow-[0_0_10px_#ff5722]"></span>}
            </button>
          </div>

          {/* 👤 PROFILE: Oranger Icon & Name */}
          <div className="relative border-l border-slate-100 dark:border-white/10 pl-4 ml-2">
            <button onClick={() => { setDropdownOpen(!dropdownOpen); setNotifOpen(false); }} className="flex items-center gap-3 group">
              {/* Profile Icon with Glow kima sidebar */}
              {userData.avatar_url ? (
                <img 
                  src={userData.avatar_url} 
                  alt={userData.full_name} 
                  className="h-10 w-10 rounded-xl object-cover shadow-[0_0_20px_rgba(255,87,34,0.45)] group-hover:scale-105 transition-all duration-300"
                />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-[#ff5722] flex items-center justify-center text-white font-black text-sm shadow-[0_0_20px_rgba(255,87,34,0.45)] group-hover:scale-105 transition-all duration-300">
                  {userData.initials}
                </div>
              )}
              <div className="hidden xl:block text-left">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-none group-hover:text-[#ff5722] transition-colors">{userData.full_name}</p>
                <p className="text-[10px] text-[#ff5722] font-black mt-1 uppercase tracking-tighter">ACCÈS {userData.role}</p>
              </div>
              <ChevronDown size={14} className={`text-slate-400 group-hover:text-[#ff5722] transition-all ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-3 w-52 rounded-2xl border border-slate-100 dark:border-white/10 bg-white dark:bg-[#0a0a0a] shadow-2xl z-[100] overflow-hidden py-2 animate-in fade-in slide-in-from-top-2">
                <button className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-[#ff5722]/10 hover:text-[#ff5722] transition-all">
                  <User size={16} /> Mon Profil
                </button>
                <div className="h-px bg-slate-100 dark:bg-white/5 my-1 mx-2" />
                <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                  <LogOut size={16} /> Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;