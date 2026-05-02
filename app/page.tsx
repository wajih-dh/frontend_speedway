"use client";
import Link from 'next/link';
import { Moon, Sun, Check, Zap, Star, Crown, Shield, BarChart3, Globe, ArrowRight } from 'lucide-react'; 
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import Image from 'next/image';

export default function LandingPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [currency] = useState({ code: "TND", symbol: "DT" });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const packs = [
    {
      name: "Simple",
      price: "300",
      icon: <Zap className="w-6 h-6 text-blue-500" />,
      features: ["3 Mois d'accès", "Task Management", "Gestion Utilisateurs"],
      color: "border-gray-100 dark:border-white/5"
    },
    {
      name: "Medium",
      price: "1900",
      icon: <Star className="w-6 h-6 text-purple-500" />,
      features: ["6 Mois d'accès", "Indemnités Routes", "Support 24/7"],
      color: "border-blue-500 shadow-2xl scale-105 z-10 bg-blue-50/30 dark:bg-blue-500/5",
      popular: true
    },
    {
      name: "VIP",
      price: "7500",
      icon: <Crown className="w-6 h-6 text-yellow-500" />,
      features: ["1 An d'accès", "Full Automation AI", "Maintenance Incluse"],
      color: "border-gray-100 dark:border-white/5"
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f172a] transition-colors duration-300 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* 1. Navigation */}
      <nav className="flex justify-between items-center py-4 px-6 max-w-6xl mx-auto sticky top-0 z-50 bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-lg border-b dark:border-white/5">
        <div className="text-xl font-bold text-blue-600 tracking-tighter flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/20 text-xs">OC</div>
            <span className="dark:text-white text-gray-900 font-black tracking-tight">OmniConnect</span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:scale-105 transition-all"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <Link href="/auth/login" className="text-gray-600 dark:text-gray-300 font-bold px-4 text-xs uppercase tracking-widest hover:text-blue-600 transition-colors">
            Login
          </Link>
          <Link href="/auth/register" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 font-black text-[10px] uppercase tracking-widest active:scale-95">
            Get Started
          </Link>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <header className="relative w-full py-16 md:py-24 flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/homepic.avif" 
            alt="Background" 
            fill 
            priority
            className="object-cover object-center opacity-40 dark:opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white dark:from-[#0f172a] via-transparent to-white dark:to-[#0f172a]"></div>
        </div>

        <div className="max-w-6xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6 text-center lg:text-left">
             <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-600/10 dark:bg-blue-500/10 border border-blue-600/20 text-blue-600 dark:text-blue-400 rounded-full text-[10px] font-black tracking-widest uppercase">
                <span className="flex h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                Next-Gen ERP Solution
             </div>
             <h1 className="text-5xl lg:text-7xl font-black text-gray-900 dark:text-white leading-[0.95] tracking-tighter italic">
                Pilotez votre <br />
                <span className="text-blue-600 not-italic">Vision.</span>
             </h1>
             <p className="text-lg text-gray-500 dark:text-gray-400 max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
               Centralisez vos opérations RH, facturation et logistique sur une plateforme ultra-rapide.
             </p>
             <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
               <a href="#pricing" className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-all hover:shadow-xl shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-2 group">
                  Voir les Packs <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
               </a>
               <button className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-8 py-4 rounded-2xl text-sm font-black text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/10 transition-all uppercase tracking-widest">
                  Démo Live
               </button>
             </div>
          </div>
          
          <div className="hidden lg:flex justify-center perspective-1000">
             <div className="relative w-72 aspect-square bg-gray-900 dark:bg-blue-600/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-2xl flex items-center justify-center overflow-hidden group hover:rotate-3 transition-all duration-500">
                <div className="text-center space-y-4">
                    <BarChart3 className="text-blue-500 w-20 h-20 mx-auto animate-pulse" />
                    <div>
                        <p className="text-white font-black text-lg tracking-widest uppercase italic">Analytics</p>
                        <p className="text-blue-400 font-mono text-[8px] tracking-[0.4em] uppercase opacity-70 italic">Terminal v1.0</p>
                    </div>
                </div>
             </div>
          </div>
        </div>
      </header>

      {/* 3. Features */}
      <section className="py-16 bg-blue-600 dark:bg-blue-700 relative z-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Shield size={24} />, title: "Sécurité Alpha", desc: "Données cryptées en AES-256." },
              { icon: <Globe size={24} />, title: "Multi-Devises", desc: "Adapté pour TND, USD, EUR." },
              { icon: <Check size={24} />, title: "Support 24/7", desc: "Assistance technique garantie." }
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center text-center group p-6 rounded-3xl hover:bg-white/10 transition-all border border-transparent hover:border-white/10">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform">
                    {feature.icon}
                </div>
                <h4 className="text-white text-lg font-black mb-2 uppercase tracking-tight">{feature.title}</h4>
                <p className="text-blue-100 text-xs font-medium opacity-80 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
        </div>
      </section>

      {/* 4. Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50 dark:bg-[#0a0f1c]">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black dark:text-white mb-4 tracking-tighter uppercase italic">Nos Tarifs</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-12 max-w-md mx-auto font-bold uppercase tracking-widest opacity-60">Solutions adaptées à votre croissance</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {packs.map((pack, i) => (
              <div key={i} className={`bg-white dark:bg-[#1c2434] p-8 rounded-[2.5rem] border-2 transition-all hover:shadow-xl flex flex-col h-full ${pack.color}`}>
                <div className="mb-6 p-4 bg-gray-50 dark:bg-white/5 rounded-2xl w-fit mx-auto">{pack.icon}</div>
                <h3 className="text-2xl font-black dark:text-white mb-6 uppercase tracking-tighter italic">{pack.name}</h3>
                <div className="text-5xl font-black dark:text-white mb-8">
                  {pack.price}<span className="text-sm font-bold text-gray-400 ml-1 italic">{currency.symbol}</span>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  {pack.features.map((f, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-400 text-left uppercase tracking-tight">
                      <Check size={14} className="text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* 🚀 السحر الكل هنا: الـ Link توّة يبعث الـ Data مريغلة */}
                <Link 
                  href={`/auth/register?redirect=/payment&pack=${pack.name}&price=${pack.price}`}
                  className="w-full py-4 rounded-2xl bg-blue-600 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-700 shadow-lg shadow-blue-500/10 transition-all active:scale-95 text-center"
                >
                  Commander
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-12 text-center text-gray-400 border-t dark:border-white/5 font-black uppercase tracking-[0.3em] text-[10px]">
        © 2026 OmniConnect ERP • Digital Excellence
      </footer>
    </div>
  );
}