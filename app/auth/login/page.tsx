"use client";
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, ArrowLeft, Loader2, ShieldCheck, Zap } from "lucide-react";
import toast from "react-hot-toast";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  

  const pack = searchParams.get("pack");
  const price = searchParams.get("price");

  const [formData, setFormData] = useState({
    username: "", 
    password: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // FastAPI OAuth2 Compatibility
      const formBody = new URLSearchParams();
      formBody.append("username", formData.username);
      formBody.append("password", formData.password);

      const res = await fetch("http://127.0.0.1:8000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formBody,
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("user_id", data.user_id || data.id);
        
        toast.success("Connexion réussie !");

        if (pack && price) {
          router.push(`/payment?pack=${pack}&price=${price}`);
        } else {
          router.push("/dashboard");
        }
      } else {

        const errorMsg = data.detail?.[0]?.msg || data.detail || "Email ou mot de passe incorrect";
        toast.error(typeof errorMsg === "string" ? errorMsg : "Erreur de connexion");
      }
    } catch (error) {
      toast.error("Impossible de joindre le serveur backend");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] flex items-center justify-center p-4">
      <Link 
        href="/" 
        className="absolute top-6 left-6 flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all text-[10px] font-black uppercase tracking-[0.2em] group"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
        Retour Home
      </Link>

      <div className="w-full max-w-[1000px] bg-white dark:bg-[#1e293b] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] border dark:border-white/5 relative">
        
        <div className="w-full md:w-1/2 p-8 md:p-14 flex flex-col justify-center">
          <div className="mb-10">
            <h1 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                Sign In <span className="text-blue-600">.</span>
            </h1>
            {/* PACK*/}
            {pack && (
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest">
                <Zap size={12} className="animate-pulse" />
                Finaliser l'achat: {pack} ({price} DT)
              </div>
            )}
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input 
                  type="email" required placeholder="nom@entreprise.tn"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-2xl focus:outline-none focus:border-blue-600 transition-all text-sm dark:text-white"
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mot de passe</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input 
                  type="password" required placeholder="••••••••••••"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-2xl focus:outline-none focus:border-blue-600 transition-all text-sm dark:text-white"
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-6 disabled:opacity-70"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Accéder à mon espace"}
            </button>
          </form>

          <p className="mt-10 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            Nouveau ? <Link href={`/auth/register?pack=${pack}&price=${price}`} className="text-blue-600 font-black">Créer un compte</Link>
          </p>
        </div>

        {/* Right Side: Branding */}
        <div className="hidden md:flex w-1/2 bg-blue-600 p-12 flex-col justify-center items-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:30px_30px]"></div>
          <div className="relative z-10 text-center">
            <h2 className="text-5xl font-black text-white uppercase tracking-tighter italic leading-none mb-4">Omni<br />Connect</h2>
            <p className="text-blue-100/70 text-[10px] font-bold uppercase tracking-[0.3em]">Safe & Encrypted Platform</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)] flex items-center justify-center text-[var(--foreground)] font-black uppercase tracking-widest">Chargement...</div>}>
      <LoginContent />
    </Suspense>
  );
}