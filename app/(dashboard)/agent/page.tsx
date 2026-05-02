"use client";
import React, { useState, useEffect } from "react";
import { 
  Search, Clock, UserCheck, UserX, 
  ChevronLeft, ChevronRight, X, Edit2, Trash2, Mail, UserPlus, MonitorPlay, Plus, Zap
} from "lucide-react";

export default function AgentPointagePage() {
  const [agents, setAgents] = useState<any[]>([]); 
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; 
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inviteMode, setInviteMode] = useState<"single" | "bulk">("single");

  const initialForm = {
    full_name: "",
    email: "",
    emails_list: "",
    role: "agent",
    base_salary: 1200,
    status: "pending"
  };
  const [formData, setFormData] = useState(initialForm);

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/users/", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) setAgents(data);
      setLoading(false);
    } catch (error) {
      console.error("Fetch error:", error);
      setLoading(false);
    }
  };

  useEffect(() => { fetchAgents(); }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData(initialForm);
    setInviteMode("single");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    let url = editingId ? `http://127.0.0.1:8000/api/users/${editingId}` : "http://127.0.0.1:8000/api/users/add";
    let method = editingId ? "PATCH" : "POST";
    
    let body = inviteMode === "bulk" ? {
      emails: formData.emails_list.split(/[\n,]+/).map(e => e.trim()).filter(e => e),
      role: formData.role.toLowerCase(),
      base_salary: Number(formData.base_salary)
    } : { ...formData, role: formData.role.toLowerCase() };

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (response.ok) { handleCloseModal(); fetchAgents(); }
    } catch (err) { console.error(err); }
  };

  const filteredAgents = agents.filter((agent: any) =>
    (agent.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (agent.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredAgents.length / itemsPerPage);
  const currentItems = filteredAgents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
        <div className="font-black text-orange-600 animate-pulse uppercase tracking-widest text-xs">OmniConnect...</div>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 p-4 md:p-10 bg-[#f8fafc] dark:bg-black min-h-screen transition-colors duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Pointage Agents</h1>
          <div className="flex items-center gap-2 mt-2 text-orange-500 font-bold text-[10px] tracking-[0.2em] uppercase bg-orange-500/10 w-fit px-4 py-1.5 rounded-full border border-orange-500/20">
            <Zap size={12} className="fill-orange-500"/> OmniConnect Core
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative group w-full md:w-80">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-600 transition-colors" />
            <input 
              type="text" placeholder="RECHERCHER..." value={searchTerm} 
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-14 pr-6 py-4 bg-white dark:bg-[#111] border border-slate-200 dark:border-white/5 rounded-2xl text-xs outline-none focus:ring-4 focus:ring-orange-500/10 dark:text-white font-bold transition-all"
            />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="w-full md:w-auto bg-orange-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-orange-700 shadow-xl shadow-orange-600/20 active:scale-95 transition-all text-xs uppercase italic flex items-center justify-center gap-2">
            <Plus size={18} /> Inviter Personnel
          </button>
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<MonitorPlay size={20}/>} color="orange" label="En Travail" value={agents.filter((a: any) => a.status === 'working').length} />
        <StatCard icon={<UserCheck size={20}/>} color="orange" label="Présents" value={agents.filter((a: any) => a.status === 'online').length} />
        <StatCard icon={<Clock size={20}/>} color="orange" label="Invitations" value={agents.filter((a: any) => a.status === 'pending').length} />
        <StatCard icon={<UserX size={20}/>} color="dark" label="Effectif Total" value={agents.length} />
      </div>

      {/* Main Table */}
      <div className="rounded-[2rem] border border-slate-200 bg-white dark:border-white/5 dark:bg-[#111] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-white/[0.02] text-[10px] uppercase font-black text-slate-400 tracking-widest">
              <tr>
                <th className="px-8 py-6">Agent</th>
                <th className="px-6 py-6 text-center">Rôle</th>
                <th className="px-6 py-6 text-center">Salaire</th>
                <th className="px-6 py-6 text-center">Status</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {currentItems.map((agent: any) => (
                <tr key={agent.id} className="hover:bg-orange-500/[0.02] dark:hover:bg-orange-500/[0.04] transition-all">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center font-black text-orange-600">
                          {agent.full_name?.substring(0, 2).toUpperCase()}
                       </div>
                       <div className="flex flex-col">
                         <span className="font-bold text-slate-800 dark:text-white text-sm">{agent.full_name}</span>
                         <span className="text-[10px] text-slate-400 font-medium">{agent.email}</span>
                       </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-center italic font-bold text-xs dark:text-slate-300">{agent.role}</td>
                  <td className="px-6 py-6 text-center font-black text-orange-600">{agent.base_salary} <span className="text-[10px] opacity-50">TND</span></td>
                  <td className="px-6 py-6 text-center"><StatusBadge status={agent.status} /></td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-orange-500 transition-colors"><Edit2 size={16}/></button>
                      <button className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-8 py-6 flex justify-between items-center bg-slate-50/50 dark:bg-white/[0.01] border-t dark:border-white/5">
           <p className="text-[10px] font-bold text-slate-400 italic">Page {currentPage} sur {totalPages || 1}</p>
           <div className="flex gap-2">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2 rounded-lg border dark:border-white/10 hover:bg-orange-500 hover:text-white transition-all disabled:opacity-30"><ChevronLeft size={16}/></button>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2 rounded-lg border dark:border-white/10 hover:bg-orange-500 hover:text-white transition-all disabled:opacity-30"><ChevronRight size={16}/></button>
           </div>
        </div>
      </div>

      {/* Invitation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#111] w-full max-w-md rounded-[2.5rem] border dark:border-white/10 overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b dark:border-white/5 flex justify-between items-center">
              <h2 className="text-2xl font-black dark:text-white uppercase italic tracking-tighter">Configuration</h2>
              <button onClick={handleCloseModal} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-all"><X size={20}/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom Complet</label>
                <input required className="w-full px-5 py-4 rounded-xl border dark:bg-white/5 dark:border-white/10 dark:text-white outline-none focus:border-orange-500 font-bold transition-all" 
                       value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                <input required type="email" className="w-full px-5 py-4 rounded-xl border dark:bg-white/5 dark:border-white/10 dark:text-white outline-none focus:border-orange-500 font-bold transition-all" 
                       value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rôle</label>
                  <select className="w-full px-4 py-4 rounded-xl border dark:bg-white/5 dark:border-white/10 dark:text-white outline-none font-bold"
                          value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                    <option value="agent">Agent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Salaire</label>
                  <input type="number" className="w-full px-4 py-4 rounded-xl border dark:bg-white/5 dark:border-white/10 dark:text-white outline-none font-bold" 
                         value={formData.base_salary} onChange={(e) => setFormData({...formData, base_salary: Number(e.target.value)})} />
                </div>
              </div>
              <button type="submit" className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-orange-700 shadow-xl shadow-orange-600/30 transition-all mt-4">
                {editingId ? "Mettre à jour" : "Confirmer l'ajout"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const StatCard = ({ icon, color, label, value }: any) => (
  <div className="p-6 bg-white dark:bg-[#111] border border-slate-100 dark:border-white/5 rounded-[1.8rem] flex items-center gap-6 hover:shadow-lg transition-all group">
    <div className={`${color === 'orange' ? 'bg-orange-600' : 'bg-slate-800'} p-4 rounded-2xl text-white`}>{icon}</div>
    <div>
      <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">{label}</p>
      <p className="text-3xl font-black text-slate-900 dark:text-white italic">{value}</p>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const config: any = {
    working: { color: 'text-orange-500', bg: 'bg-orange-500/10', label: 'En Travail' },
    online: { color: 'text-green-500', bg: 'bg-green-500/10', label: 'Présent' },
    pending: { color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Invité' },
  };
  const current = config[status] || { color: 'text-slate-400', bg: 'bg-slate-400/10', label: status };
  return (
    <div className={`px-4 py-1.5 rounded-full ${current.bg} ${current.color} text-[9px] font-black uppercase tracking-widest border border-white/5 inline-flex items-center gap-2`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span> {current.label}
    </div>
  );
};