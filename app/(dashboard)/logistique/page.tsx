"use client";
import React, { useState, useEffect } from "react";
import { 
  Box, Package, AlertTriangle, TrendingUp, 
  Search, Plus, MoreVertical, Edit3, Trash2 
} from "lucide-react";

const stockData = [
  { id: 1, name: "Laptop Dell XPS 15", sku: "DELL-001", category: "Informatique", qty: 15, price: "3500.000", status: "En Stock" },
  { id: 2, name: "Écran LG 27' 4K", sku: "LG-992", category: "Accessoires", qty: 3, price: "1200.000", status: "Low Stock" },
  { id: 3, name: "Clavier Mécanique RGB", sku: "KBD-12", category: "Accessoires", qty: 0, price: "250.000", status: "Rupture" },
  { id: 4, name: "Serveur ProLiant Gen10", sku: "HP-SVR-01", category: "Serveurs", qty: 5, price: "8900.000", status: "En Stock" },
];

export default function LogistiquePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <div className="p-6 space-y-8 bg-slate-50 dark:bg-[#0f172a] min-h-screen transition-colors duration-300">
      
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Logistique & Stock</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic">Gérez vos inventaires et mouvements de produits</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 text-xs font-black text-white bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all">
          <Plus size={18} /> AJOUTER PRODUIT
        </button>
      </div>

      {/* --- Quick Stats --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<Package size={24}/>} label="Total Produits" value="154" color="blue" />
        <StatCard icon={<AlertTriangle size={24}/>} label="Alertes Stock" value="12" color="orange" />
        <StatCard icon={<TrendingUp size={24}/>} label="Valeur Totale" value="45.8k DT" color="green" />
      </div>

      {/* --- Inventory Table --- */}
      <div className="bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-[2.5rem] shadow-sm overflow-hidden transition-colors">
        <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
          <div className="relative w-full max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Chercher un produit ou SKU..." 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-none rounded-xl text-xs outline-none text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/30">
              <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <th className="px-8 py-5">Produit / SKU</th>
                <th className="px-8 py-5">Catégorie</th>
                <th className="px-8 py-5 text-center">Quantité</th>
                <th className="px-8 py-5">Prix Unit.</th>
                <th className="px-8 py-5">Statut</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {stockData.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">{item.name}</span>
                      <span className="text-[10px] font-black text-blue-500 uppercase">{item.sku}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-xs text-slate-500 font-bold">{item.category}</td>
                  <td className="px-8 py-5 text-center">
                    <span className="font-black text-slate-900 dark:text-white">{item.qty}</span>
                  </td>
                  <td className="px-8 py-5 font-bold text-slate-700 dark:text-slate-300">{item.price} DT</td>
                  <td className="px-8 py-5">
                    <StockStatus status={item.status} />
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-blue-500 rounded-lg transition-colors"><Edit3 size={16}/></button>
                      <button className="p-2 text-slate-400 hover:text-red-500 rounded-lg transition-colors"><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- Components ---
const StatCard = ({ icon, label, value, color }: any) => {
  const colors: any = {
    blue: "bg-blue-600 shadow-blue-500/20",
    orange: "bg-orange-500 shadow-orange-500/20",
    green: "bg-green-600 shadow-green-500/20",
  };
  return (
    <div className={`${colors[color]} p-6 rounded-[2rem] text-white flex items-center gap-5 shadow-xl transition-transform hover:scale-[1.02]`}>
      <div className="p-3 bg-white/20 rounded-2xl">{icon}</div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest opacity-80">{label}</p>
        <p className="text-2xl font-black">{value}</p>
      </div>
    </div>
  );
};

const StockStatus = ({ status }: { status: string }) => {
  const styles: any = {
    "En Stock": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    "Low Stock": "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    "Rupture": "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  };
  return (
    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase border ${styles[status]}`}>
      {status}
    </span>
  );
};