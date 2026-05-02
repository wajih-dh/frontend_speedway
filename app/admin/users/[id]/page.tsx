// app/admin/users/[id]/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";

export default function UserDetailPage({ params }: { params: any }) {
  const resolvedParams: any = React.use(params);
  const id = resolvedParams.id;
  const { theme, setTheme } = useTheme();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const response = await fetch(`http://127.0.0.1:8000/api/users/${id}`, {
          method: "GET",
          headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else {
          setError("Impossible de contacter le serveur (Network Error).");
        }
      } catch (err) {
        setError("Erreur: Impossible de contacter le serveur (Network Error).");
      } finally {
        setLoading(false);
      }
    };
    fetchUserDetails();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (error) return (
    <div className="p-10 min-h-screen flex flex-col items-center justify-center bg-[var(--background)] text-[var(--foreground)]">
      <p className="text-xl font-bold text-red-500 mb-6">⚠️ {error}</p>
      <button onClick={() => window.location.reload()} className="px-6 py-2 bg-[var(--card)] hover:bg-neutral-200 dark:hover:bg-slate-700 border border-[var(--border)] rounded-xl transition-all">Réessayer</button>
    </div>
  );

  return (
    <div className="min-h-screen p-6 md:p-12 bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-10">
          <Link href="/admin/users" className="text-sm opacity-60 hover:opacity-100 transition-all font-bold">← BACK</Link>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="px-4 py-2 bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] rounded-full text-[10px] font-black uppercase hover:bg-neutral-200 dark:hover:bg-slate-800 transition-all">
             {theme === "dark" ? "☀️ LIGHT MODE" : "🌙 DARK MODE"}
          </button>
        </div>

        <div className="rounded-[2.5rem] border border-[var(--border)] p-10 bg-[var(--card)] backdrop-blur-md transition-colors duration-300">
          <div className="flex flex-col md:flex-row items-center gap-12">
            
            <div className="relative">
              <div className="w-40 h-40 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-6xl font-black shadow-2xl">
                {user?.full_name?.charAt(0) || "U"}
              </div>
              <div className="absolute bottom-2 right-2 w-8 h-8 bg-green-500 border-4 border-[var(--background)] rounded-full transition-colors duration-300"></div>
            </div>

            <div className="flex-1 w-full text-center md:text-left">
              <h1 className="text-5xl font-black mb-2 tracking-tight">{user?.full_name}</h1>
              <span className="px-4 py-1 bg-blue-600 text-[10px] font-black rounded-lg uppercase tracking-widest text-white">{user?.role || "ADMIN"}</span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 mt-12 pt-8 border-t border-[var(--border)]">
                <InfoItem label="EMAIL PROFESSIONNEL" value={user?.email} />
                <InfoItem label="TÉLÉPHONE" value={user?.phone || "Non renseigné"} />
                <InfoItem label="VILLE / GOUVERNORAT" value={user?.city || "Non spécifié"} />
                <InfoItem label="PAYS D'ORIGINE" value={user?.country || "Tunisie"} />
              </div>
            </div>
          </div>

          <div className="mt-12 p-8 rounded-3xl bg-neutral-100 dark:bg-black/20 border border-[var(--border)] transition-colors duration-300">
            <h4 className="text-[10px] font-black opacity-30 tracking-[0.3em] uppercase mb-4 text-[var(--foreground)]">Biographie</h4>
            <p className="opacity-70 italic text-lg leading-relaxed">
              {user?.bio || "Cet utilisateur n'a pas encore partagé sa biographie."}
            </p>
          </div>
        </div>

        <p className="text-center mt-8 text-[10px] opacity-20 font-bold tracking-[0.5em]">ID: {id}</p>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-black opacity-40 tracking-widest text-[var(--foreground)] uppercase">{label}</span>
      <span className="text-lg font-bold">{value}</span>
    </div>
  );
}

