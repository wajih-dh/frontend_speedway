"use client";
import React, { useState, useEffect } from "react";
import { 
  Calendar, Plane, Clock, Search, Filter, Plus, X, Info, ChevronLeft, ChevronRight, Loader2, Pencil, Trash2
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

interface Conge {
  id: string;
  agent_id: string;
  agent_name: string;
  type: string;
  date_debut: string;
  date_fin: string;
  duree: number;
  status: string;
  reason?: string;
  admin_comment?: string;
  date_retour_effectif?: string;
  created_at: string;
}

interface UserMe {
  id: string;
  full_name: string;
  role: string;
  company_id: string;
  solde_conge?: number;
}

export default function CongesPage() {
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [conges, setConges] = useState<Conge[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserMe | null>(null);
  const [error, setError] = useState("");

  // Form state
  const [formType, setFormType] = useState("Annuel");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [formReason, setFormReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Agents selection
  const [agents, setAgents] = useState<{ id: string; full_name: string; status: string }[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [loadingAgents, setLoadingAgents] = useState(false);

  // Edit mode
  const [editingId, setEditingId] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(conges.length / itemsPerPage));
  const currentItems = conges.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    loadData();
  }, [mounted]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Non authentifié");
        setLoading(false);
        return;
      }

      // 1. Get current user
      const userRes = await fetch(`${API_BASE}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!userRes.ok) throw new Error("Impossible de récupérer l'utilisateur");
      const userData: UserMe = await userRes.json();
      setUser(userData);
      setSelectedAgentId(userData.id); // default to current user

      // 2. Get conges for company
      const congesRes = await fetch(
        `${API_BASE}/api/conges/all?company_id=${userData.company_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!congesRes.ok) throw new Error("Impossible de récupérer les congés");
      const congesData: Conge[] = await congesRes.json();
      setConges(congesData);
    } catch (err: any) {
      setError(err.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingId(null);
    setFormType("Annuel");
    setFormStart("");
    setFormEnd("");
    setFormReason("");
    setSelectedAgentId(user?.id || "");
    setIsModalOpen(true);
  }

  function openEditModal(conge: Conge) {
    setEditingId(conge.id);
    setFormType(conge.type);
    setFormStart(new Date(conge.date_debut).toISOString().split("T")[0]);
    setFormEnd(new Date(conge.date_fin).toISOString().split("T")[0]);
    setFormReason(conge.reason || "");
    setSelectedAgentId(conge.agent_id);
    setIsModalOpen(true);
  }

  async function handleDelete(congeId: string) {
    if (!confirm("Voulez-vous vraiment supprimer cette demande ?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/conges/${congeId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Erreur lors de la suppression");
      }
      await loadData();
    } catch (err: any) {
      alert(err.message || "Erreur");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!formStart || !formEnd) return;
    if (!selectedAgentId) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const payload = {
        type: formType,
        date_debut: new Date(formStart).toISOString(),
        date_fin: new Date(formEnd).toISOString(),
        reason: formReason || undefined,
      };

      let res;
      if (editingId) {
        res = await fetch(`${API_BASE}/api/conges/${editingId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_BASE}/api/conges/demander`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...payload, agent_id: selectedAgentId }),
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Erreur lors de l'envoi");
      }

      // Reset form and reload
      setFormType("Annuel");
      setFormStart("");
      setFormEnd("");
      setFormReason("");
      setEditingId(null);
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || "Erreur");
    } finally {
      setSubmitting(false);
    }
  }

  async function loadAgents() {
    if (!user) return;
    setLoadingAgents(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/users/agents-list`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAgents(data);
      }
    } catch {
      // silently fail — fallback to current user
    } finally {
      setLoadingAgents(false);
    }
  }

  useEffect(() => {
    if (isModalOpen) loadAgents();
  }, [isModalOpen]);
  const pris = conges
    .filter(c => ["approuve", "en_cours", "termine"].includes(c.status))
    .reduce((sum, c) => sum + (c.duree || 0), 0);
  const enAttente = conges.filter(c => c.status === "en_attente").length;
  const maladie = conges
    .filter(c => c.type.toLowerCase() === "maladie" && ["approuve", "en_cours", "termine"].includes(c.status))
    .reduce((sum, c) => sum + (c.duree || 0), 0);

  if (!mounted) return null;

  return (
    <div className="p-6 space-y-6 bg-[var(--background)] min-h-screen transition-colors duration-300 text-[var(--foreground)]">
      
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase flex items-center gap-3">
            <Plane className="text-orange-500 rotate-45" size={28} />
            Gestion des Congés
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium ml-10">Suivi des absences et disponibilités</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-orange-600 text-white px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={18} strokeWidth={3} />
          <span>DEMANDER UN CONGÉ</span>
        </button>
      </div>

      {/* --- Quick Overview Stats --- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SoldeCard label="Solde Annuel" value={`${user?.solde_conge ?? 0} Jours`} color="blue" />
        <SoldeCard label="Pris" value={`${pris} Jours`} color="green" />
        <SoldeCard label="En Attente" value={`${enAttente}`} color="orange" />
        <SoldeCard label="Maladie" value={`${maladie}`} color="red" />
      </div>

      {/* --- Main Content (Table) --- */}
      <div className="bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm transition-colors">
        <div className="p-6 border-b border-neutral-200 dark:border-slate-800 flex justify-between items-center">
           <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
             <Info size={14} /> Historique des demandes
           </h3>
           <div className="flex gap-2">
             <button onClick={loadData} className="p-2 bg-neutral-100 dark:bg-slate-900 rounded-xl text-slate-400 hover:text-orange-500 transition-all">
               {loading ? <Loader2 size={16} className="animate-spin" /> : <Filter size={16} />}
             </button>
           </div>
        </div>

        {error && (
          <div className="p-6 text-center text-red-500 text-sm font-bold">{error}</div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/30 dark:bg-slate-900/20">
              <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <th className="px-8 py-5">Agent</th>
                <th className="px-8 py-5">Type</th>
                <th className="px-8 py-5">Période</th>
                <th className="px-8 py-5 text-center">Durée</th>
                <th className="px-8 py-5 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center">
                    <Loader2 size={24} className="animate-spin mx-auto text-orange-500" />
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-sm text-slate-400 font-bold">
                    Aucune demande trouvée
                  </td>
                </tr>
              ) : (
                currentItems.map((conge) => (
                  <tr key={conge.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors">{conge.agent_name}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[10px] font-black px-3 py-1 bg-neutral-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg uppercase transition-colors">
                        {conge.type}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 italic tracking-tighter">
                          Du {formatDate(conge.date_debut)}
                        </span>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 italic tracking-tighter">
                          Au {formatDate(conge.date_fin)}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center text-sm font-black text-orange-500">
                      {conge.duree}j
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <StatusBadge status={conge.status} />
                        {conge.status === "en_attente" && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(conge)}
                              className="p-1.5 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-500/20 text-orange-500 transition-all opacity-0 group-hover:opacity-100"
                              title="Modifier"
                            >
                              <Pencil size={14} strokeWidth={2.5} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(conge.id)}
                              className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500 transition-all opacity-0 group-hover:opacity-100"
                              title="Supprimer"
                            >
                              <Trash2 size={14} strokeWidth={2.5} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* --- Pagination Footer --- */}
        <div className="p-6 border-t border-neutral-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/20 dark:bg-slate-900/10">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Affichage {currentItems.length} sur {conges.length} demandes
          </p>
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-neutral-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-20 transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-neutral-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-20 transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* --- Modal --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[var(--background)] w-full max-w-lg rounded-[2.5rem] shadow-2xl border border-neutral-200 dark:border-slate-800 animate-in zoom-in-95 transition-all">
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-black uppercase tracking-tighter transition-colors">
                  {editingId ? "Modifier Demande" : "Nouvelle Demande"}
                </h2>
                <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Agent Selection */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Sélectionner l'agent</label>
                  {loadingAgents ? (
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Loader2 size={14} className="animate-spin" /> Chargement des agents...
                    </div>
                  ) : agents.length === 0 ? (
                    <div className="text-xs text-slate-400">Aucun agent trouvé</div>
                  ) : (
                    <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                      {agents.map((agent) => (
                        <label
                          key={agent.id}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            selectedAgentId === agent.id
                              ? "border-orange-500 bg-orange-500/5"
                              : "border-neutral-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-white/5"
                          }`}
                        >
                          <input
                            type="radio"
                            name="agent"
                            value={agent.id}
                            checked={selectedAgentId === agent.id}
                            onChange={() => setSelectedAgentId(agent.id)}
                            className="accent-orange-500 w-4 h-4"
                          />
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{agent.full_name}</span>
                            <span className="text-[10px] text-slate-400 uppercase">{agent.status}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Type de congé</label>
                  <select 
                    value={formType}
                    onChange={e => setFormType(e.target.value)}
                    className="w-full px-4 py-3 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-xl text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-orange-500/20 appearance-none transition-all"
                  >
                    <option>Annuel</option>
                    <option>Maladie</option>
                    <option>Exceptionnel</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 transition-colors">Date Début</label>
                    <input 
                      type="date" 
                      required
                      value={formStart}
                      onChange={e => setFormStart(e.target.value)}
                      className="w-full px-4 py-3 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-xl text-sm text-[var(--foreground)] outline-none transition-all" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 transition-colors">Date Fin</label>
                    <input 
                      type="date" 
                      required
                      value={formEnd}
                      onChange={e => setFormEnd(e.target.value)}
                      className="w-full px-4 py-3 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-xl text-sm text-[var(--foreground)] outline-none transition-all" 
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Motif (optionnel)</label>
                  <textarea
                    value={formReason}
                    onChange={e => setFormReason(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-xl text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-orange-500/20 transition-all resize-none"
                    placeholder="Raison de la demande..."
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors">
                  Annuler
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="flex-1 bg-orange-600 text-white py-4 rounded-2xl font-black text-[10px] shadow-lg shadow-orange-500/30 uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-orange-700 transition-all disabled:opacity-50"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : editingId ? "Modifier la demande" : "Envoyer la demande"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Helpers ---

function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

// --- Components ---

const SoldeCard = ({ label, value, color }: any) => {
  const colors: any = {
    blue: "text-orange-600 bg-orange-500/10",
    green: "text-green-600 bg-green-500/10",
    orange: "text-orange-600 bg-orange-500/10",
    red: "text-red-600 bg-red-500/10",
  };
  return (
    <div className="bg-[var(--card)] p-5 rounded-[2rem] border border-neutral-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center group hover:border-orange-500/30 transition-all cursor-default">
      <span className="text-xl font-black text-[var(--foreground)] group-hover:scale-110 transition-transform tracking-tighter">{value}</span>
      <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full mt-2 ${colors[color]} transition-colors`}>
        {label}
      </span>
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: any = {
    en_attente: "bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400",
    approuve: "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400",
    refuse: "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400",
    en_cours: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
    termine: "bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400",
  };
  const labels: any = {
    en_attente: "En attente",
    approuve: "Approuvé",
    refuse: "Refusé",
    en_cours: "En cours",
    termine: "Terminé",
  };
  return (
    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tight ${styles[status] || styles.en_attente} transition-colors`}>
      {labels[status] || status}
    </span>
  );
};
