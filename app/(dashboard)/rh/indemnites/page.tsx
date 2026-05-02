"use client";
import React, { useState, useEffect } from "react";
import { 
  Plus, Search, FileText, DollarSign, 
  CheckCircle2, Clock, Filter, X, ChevronLeft, ChevronRight 
} from "lucide-react";

const indemnitesData = [
  { id: 1, agent: "Islem Saidi", type: "Transport", amount: "120.000", date: "22 Mar 2026", status: "Approuvé" },
  { id: 2, agent: "Ahmed Ben Ali", type: "Déjeuner", amount: "45.500", date: "24 Mar 2026", status: "En attente" },
  { id: 3, agent: "Sonia Mansour", type: "Internet", amount: "60.000", date: "25 Mar 2026", status: "Approuvé" },
  { id: 4, agent: "Fares Gharbi", type: "Mission", amount: "350.000", date: "26 Mar 2026", status: "Rejeté" },
  { id: 5, agent: "Mouna Dridi", type: "Transport", amount: "80.000", date: "27 Mar 2026", status: "Approuvé" },
  { id: 6, agent: "Sami Jellali", type: "Formation", amount: "500.000", date: "28 Mar 2026", status: "En attente" },
];

export default function IndemnitesPage() {
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(indemnitesData.length / itemsPerPage);
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = indemnitesData.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <div className="p-6 space-y-6 bg-[var(--background)] min-h-screen transition-colors duration-300 text-[var(--foreground)]">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase">Indemnités &amp; Primes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic">Gestion des frais et remboursements</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-orange-600 text-white px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={18} strokeWidth={3} />
          <span>NOUVELLE DEMANDE</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard icon={<DollarSign />} label="Total Approuvé" value="575.500 DT" color="blue" />
        <SummaryCard icon={<Clock />} label="En Attente" value="03 Demandes" color="orange" />
        <SummaryCard icon={<CheckCircle2 />} label="Ce Mois" value="+12.5%" color="green" />
      </div>

      <div className="bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm transition-colors">
        <div className="p-6 border-b border-neutral-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative group flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Rechercher une demande..." 
              className="w-full pl-10 pr-4 py-2.5 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-2 focus:ring-orange-500/20 text-[var(--foreground)] transition-all"
            />
          </div>
          <button className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-orange-500 transition-colors">
            <Filter size={14} /> Filtrer par statut
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/50 dark:bg-slate-900/30">
              <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <th className="px-8 py-5">Agent</th>
                <th className="px-8 py-5">Type de Frais</th>
                <th className="px-8 py-5">Montant</th>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-slate-800">
              {currentItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                  <td className="px-8 py-4">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors">{item.agent}</span>
                  </td>
                  <td className="px-8 py-4">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 italic">
                      <FileText size={14} /> {item.type}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <span className="text-sm font-black text-orange-500 transition-colors">{item.amount} DT</span>
                  </td>
                  <td className="px-8 py-4 text-xs font-bold text-slate-400 uppercase">{item.date}</td>
                  <td className="px-8 py-4">
                    <StatusTag status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-neutral-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {currentPage} sur {totalPages}
          </p>
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-neutral-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-neutral-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-30 transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[var(--background)] w-full max-w-lg rounded-[2.5rem] shadow-2xl border border-neutral-200 dark:border-slate-800 animate-in zoom-in-95 transition-all">
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-black uppercase tracking-tighter italic transition-colors">Nouveau Remboursement</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-4">
                <InputGroup label="Type de frais" placeholder="ex: Frais de mission" />
                <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="Montant (DT)" placeholder="0.000" type="number" />
                  <InputGroup label="Date" type="date" />
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors">Annuler</button>
                <button className="flex-1 bg-orange-600 text-white py-4 rounded-2xl font-black text-[10px] shadow-lg shadow-orange-500/30 uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-orange-700 transition-all">
                   Soumettre
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value, color }: any) {
  const styles: any = {
    blue: "bg-orange-600 shadow-orange-500/20 text-white",
    green: "bg-green-500 shadow-green-500/20 text-white",
    orange: "bg-orange-500 shadow-orange-500/20 text-white",
  };
  return (
    <div className="p-6 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-3xl shadow-sm flex items-center gap-5 transition-all hover:translate-y-[-2px]">
      <div className={`p-4 rounded-2xl ${styles[color]}`}>
        {React.cloneElement(icon as React.ReactElement<any>, { size: 22, strokeWidth: 3 })}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.1em] transition-colors">{label}</p>
        <p className="text-xl font-black text-[var(--foreground)] leading-none mt-1 transition-colors">{value}</p>
      </div>
    </div>
  );
}

function StatusTag({ status }: { status: string }) {
  const styles: any = {
    Approuvé: "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400",
    "En attente": "bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400",
    Rejeté: "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400",
  };
  return (
    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter ${styles[status]}`}>
      {status}
    </span>
  );
}

function InputGroup({ label, placeholder, type = "text" }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase ml-1 tracking-widest transition-colors">{label}</label>
      <input 
        type={type} 
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500/20 text-[var(--foreground)] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
      />
    </div>
  );
}

