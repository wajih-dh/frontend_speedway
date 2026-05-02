"use client";
import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Building2, Mail, Lock, User, Loader2, ArrowLeft, ShieldCheck, Zap } from "lucide-react";
import toast from "react-hot-toast";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const pack = searchParams.get("pack");
  const price = searchParams.get("price");
  const redirect = searchParams.get("redirect") || "/payment";

  const [formData, setFormData] = useState({
    company_name: "",
    full_name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/users/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Compte créé ! Connectez-vous.");
        router.push(`/auth/login?pack=${pack}&price=${price}&redirect=${redirect}`);
      } else {
        let errorMsg = "Erreur d'inscription";
        if (data.detail) {
          errorMsg = Array.isArray(data.detail) ? data.detail[0]?.msg : data.detail;
        }
        toast.error(typeof errorMsg === "string" ? errorMsg : "Vérifiez vos informations");
      }
    } catch (err) {
      toast.error("Erreur serveur : Impossible de joindre l'API");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#0f172a] p-4 font-sans text-slate-900 dark:text-white transition-colors duration-300">
      <div className="w-full max-w-[1000px] flex overflow-hidden rounded-[2.5rem] bg-white dark:bg-[#1c2434] shadow-2xl border border-slate-200 dark:border-white/5 min-h-[650px] transition-colors duration-300">
        
        {/* Left Side: Branding */}
        <div className="hidden md:flex w-1/2 bg-blue-600 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
          <div>
            <div className="bg-white/20 w-fit p-3 rounded-2xl mb-6 backdrop-blur-md border border-white/10">
               <ShieldCheck size={40} className="text-white" />
            </div>
            <h2 className="text-4xl font-black tracking-tighter mb-4 uppercase italic text-white">OmniConnect</h2>
            <p className="text-blue-100 text-lg font-medium leading-relaxed max-w-xs">
              Créez votre compte en quelques secondes et commencez à gérer votre business.
            </p>
          </div>
          <div className="relative z-10">
            <div className="h-1 w-12 bg-white/40 mb-4 rounded-full"></div>
            <p className="text-blue-200 text-[10px] font-mono uppercase tracking-[0.2em]">Scale your business today</p>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <Link href="/" className="text-slate-500 hover:text-blue-400 flex items-center gap-2 text-xs font-bold transition-all mb-6 uppercase tracking-widest">
               <ArrowLeft size={14} /> Accueil
            </Link>
            <h1 className="text-4xl font-black mb-2 tracking-tight uppercase italic">S'inscrire</h1>
            
            {pack && (
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest">
                <Zap size={12} className="animate-pulse" /> Pack {pack} sélectionné
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 dark:text-slate-400">Nom de l'entreprise</label>
              <div className="relative group">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="text" required placeholder="Ex: My Startup"
                  className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 dark:text-white focus:border-blue-500 outline-none transition-all text-sm"
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 dark:text-slate-400">Nom complet</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="text" required placeholder="Prénom et Nom"
                  className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 dark:text-white focus:border-blue-500 outline-none transition-all text-sm"
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 dark:text-slate-400">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="email" required placeholder="contact@startup.tn"
                  className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 dark:text-white focus:border-blue-500 outline-none transition-all text-sm"
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 dark:text-slate-400">Mot de passe</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="password" required placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 dark:text-white focus:border-blue-500 outline-none transition-all text-sm"
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl mt-4 shadow-xl shadow-blue-900/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 uppercase tracking-wider text-sm"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Créer mon compte"}
            </button>
          </form>

          <p className="mt-8 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
            Déjà inscrit ?{" "}
            <Link 
              href={`/auth/login?pack=${pack || ""}&price=${price || ""}`} 
              className="text-blue-600 hover:text-blue-400 ml-1 transition-colors font-black"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] flex items-center justify-center text-slate-900 dark:text-white transition-colors duration-300">Chargement...</div>}>
      <RegisterContent />
    </Suspense>
  );
}

