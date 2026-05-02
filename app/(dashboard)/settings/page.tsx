"use client";
import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Save, Clock, Building, Loader2, Sun, Moon, Monitor,
  Bell, Globe, Shield, ChevronDown, Palette, Zap,
} from "lucide-react";
import toast from "react-hot-toast";

interface SectionHeaderProps { icon: React.ReactNode; title: string; subtitle: string; }
interface FormFieldProps { label: string; hint?: string; children: React.ReactNode; }

function SectionHeader({ icon, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="flex items-start gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-white/5">
      <div className="mt-0.5 p-2 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-500">{icon}</div>
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
    </div>
  );
}

function FormField({ label, hint, children }: FormFieldProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 py-4 border-b border-slate-50 dark:border-white/5 last:border-0">
      <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
        {hint && <p className="text-xs text-slate-400 mt-1 font-normal">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}

const inputCls = "w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500/50 transition-all";

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>("entreprise");
  const [saving, setSaving] = useState(false);
  const { theme, setTheme } = useTheme();

  const [config, setConfig] = useState({
    name: "",
    config_work_hours: 8,
    config_lunch_start: "12:00",
    config_lunch_end: "13:00",
  });

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("token");
    fetch("http://127.0.0.1:8000/api/companies/settings", {
        headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => { if (data) setConfig(prev => ({ ...prev, ...data })); })
      .catch(() => console.error("Erreur API"));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://127.0.0.1:8000/api/companies/settings", {
        method: "PUT",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(config),
      });
      if (res.ok) toast.success("Configuration enregistrée !");
    } catch { toast.error("Erreur de connexion"); } 
    finally { setSaving(false); }
  };

  if (!mounted) return null;

  // Liste complète respectant tes images
  const NAV_ITEMS = [
    { id: "entreprise", label: "Entreprise", desc: "Identité & secteur", icon: <Building size={18}/> },
    { id: "apparence", label: "Apparence", desc: "Thème & couleurs", icon: <Palette size={18}/> },
    { id: "horaires", label: "Horaires", desc: "Temps de travail", icon: <Clock size={18}/> },
    { id: "notifications", label: "Notifications", desc: "Alertes & rappels", icon: <Bell size={18}/> },
    { id: "localisation", label: "Localisation", desc: "Langue & fuseau", icon: <Globe size={18}/> },
    { id: "securite", label: "Sécurité", desc: "Session & accès", icon: <Shield size={18}/> },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-black transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <header className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Paramètres</h1>
            <div className="flex items-center gap-2 text-orange-500 font-bold text-[10px] tracking-[0.2em] uppercase bg-orange-500/10 w-fit px-4 py-1.5 rounded-full border border-orange-500/20">
              <Zap size={12} className="fill-orange-500"/> OmniConnect
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">Configurez votre environnement de travail.</p>
        </header>

        <form onSubmit={handleSave} className="space-y-3">
          {NAV_ITEMS.map((item) => {
            const isOpen = activeSection === item.id;
            return (
              <div key={item.id} className="bg-white dark:bg-[#111] rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden shadow-sm hover:shadow-lg transition-all">
                <button type="button" onClick={() => setActiveSection(isOpen ? null : item.id)} className="w-full p-5 flex items-center justify-between hover:bg-orange-500/[0.02] dark:hover:bg-orange-500/[0.04] transition-colors">
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-2 bg-orange-500/10 text-orange-600 dark:text-orange-500 rounded-xl">{item.icon}</div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{item.label}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 border-t border-slate-50 dark:border-white/5 pt-6 animate-in fade-in slide-in-from-top-1">
                    {item.id === "entreprise" && (
                      <>
                        <SectionHeader icon={<Building size={20}/>} title="Entreprise" subtitle="Informations générales" />
                        <FormField label="Nom de la société"><input className={inputCls} value={config.name || ""} onChange={e => setConfig({...config, name: e.target.value})} /></FormField>
                      </>
                    )}

                    {item.id === "horaires" && (
                      <>
                        <SectionHeader icon={<Clock size={20}/>} title="Horaires" subtitle="Temps de travail et pauses" />
                        <FormField label="Objectif journalier" hint="Heures travaillées">
                          <div className="flex items-center gap-2">
                            <input type="number" step="0.5" className={inputCls} value={config.config_work_hours} onChange={e => setConfig({...config, config_work_hours: parseFloat(e.target.value)})} />
                            <span className="text-slate-500 dark:text-slate-400 text-sm">heures</span>
                          </div>
                        </FormField>
                        <FormField label="Pause déjeuner" hint="Plage horaire">
                          <div className="flex items-center gap-3">
                            <input type="time" className={inputCls} value={config.config_lunch_start} onChange={e => setConfig({...config, config_lunch_start: e.target.value})} />
                            <span className="text-slate-400">à</span>
                            <input type="time" className={inputCls} value={config.config_lunch_end} onChange={e => setConfig({...config, config_lunch_end: e.target.value})} />
                          </div>
                        </FormField>
                      </>
                    )}

                    {item.id === "apparence" && (
                      <>
                        <SectionHeader icon={<Palette size={20}/>} title="Thème" subtitle="Style de l'interface" />
                        <div className="grid grid-cols-3 gap-4">
                          {[{ id: 'light', icon: <Sun size={20}/>, label: 'Clair' }, { id: 'dark', icon: <Moon size={20}/>, label: 'Sombre' }, { id: 'system', icon: <Monitor size={20}/>, label: 'Système' }].map((t) => (
                            <button key={t.id} type="button" onClick={() => setTheme(t.id)} className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${theme === t.id ? "border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-500" : "border-slate-100 dark:border-white/5 text-slate-500 dark:text-slate-400"}`}>
                              {t.icon}<span className="text-xs font-bold">{t.label}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Autres sections (Placeholders pour garder le style) */}
                    {["notifications", "localisation", "securite"].includes(item.id) && (
                        <p className="text-sm text-slate-500 py-4">Options de {item.label} bientôt disponibles.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <div className="pt-8">
            <button type="submit" disabled={saving} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-orange-600/20 flex justify-center items-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50">
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
