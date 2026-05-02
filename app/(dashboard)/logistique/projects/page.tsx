"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Plus, FolderKanban, ArrowRight, Loader2, X, 
  CheckCircle2, Users, Trash2, Edit3, Search, Calendar, Hash
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

const PROJECTS_API = "http://127.0.0.1:8000/api/projects/";
const USERS_API = "http://127.0.0.1:8000/api/users/"; 

const ProjectsPage = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "", 
    assigned_agents: [] as string[], 
    deadline: "",
    company_id: "my-company-123",
    client_id: "",
    client_name: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [resProjects, resUsers] = await Promise.all([
        axios.get(PROJECTS_API, config),
        axios.get(USERS_API, config)
      ]);
      setProjects(resProjects.data);
      setAgents(resUsers.data);
    } catch (error) {
      toast.error("Erreur de synchronisation");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredProjects = projects.filter((p) => {
    const query = searchQuery.toLowerCase();
    const dateStr = new Date(p.created_at).toLocaleDateString();
    return (
      p.name.toLowerCase().includes(query) || 
      p._id.toLowerCase().includes(query) || 
      dateStr.includes(query)
    );
  });

  const openModal = (project: any = null) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        name: project.name,
        description: project.description || "",
        assigned_agents: Array.isArray(project.assigned_agents) ? project.assigned_agents : [],
        deadline: project.deadline ? project.deadline.split('T')[0] : "",
        company_id: project.company_id,
        client_id: project.client_id || "",
        client_name: project.client_name || ""
      });
    } else {
      setEditingProject(null);
      setFormData({ name: "", description: "", assigned_agents: [], deadline: "", company_id: "my-company-123", client_id: "", client_name: "" });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Supprimer le projet "${name}" et ses tâches ?`)) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${PROJECTS_API}${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Projet et tâches supprimés");
      setProjects(prev => prev.filter(p => p._id !== id));
    } catch (error) {
      toast.error("Erreur suppression");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editingProject) {
        await axios.put(`${PROJECTS_API}${editingProject._id}`, formData, config);
        toast.success("Mis à jour !");
      } else {
        await axios.post(PROJECTS_API, formData, config);
        toast.success("Projet lancé !");
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error("Erreur d'enregistrement");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-6 lg:p-10 text-[var(--foreground)] font-sans">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black tracking-tighter italic uppercase">
              Projects<span className="text-orange-500">.</span>
            </h1>
            <p className="text-neutral-400 dark:text-slate-500 text-[10px] font-bold tracking-[0.3em] uppercase mt-1">
              OmniConnect ERP System
            </p>
          </div>

          <div className="flex w-full md:w-auto gap-4">
            <div className="relative flex-1 md:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-slate-500 group-focus-within:text-orange-500 transition-colors" size={18} />
              <input 
                type="text"
                placeholder="Search by ID, Name or Date..."
                className="w-full bg-[var(--card)] border border-neutral-200 dark:border-slate-800 py-3 pl-12 pr-4 rounded-2xl text-xs font-bold outline-none focus:border-orange-500 transition-all text-[var(--foreground)]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              onClick={() => openModal()}
              className="flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-orange-500/20 active:scale-95"
            >
              <Plus size={18} /> New
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-40">
            <Loader2 className="animate-spin text-orange-500" size={40} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div key={project._id} className="group bg-[var(--card)] border border-neutral-200 dark:border-slate-800 rounded-[2rem] p-6 hover:border-orange-500/40 transition-all relative overflow-hidden">
                
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-neutral-100 dark:bg-slate-900 rounded-2xl text-orange-500 group-hover:bg-orange-600 group-hover:text-white transition-all">
                    <FolderKanban size={20} />
                  </div>

                  <div className="flex gap-1 bg-neutral-100 dark:bg-slate-950/50 p-1 rounded-xl border border-neutral-200 dark:border-slate-800">
                    <button onClick={() => openModal(project)} className="p-2 text-neutral-500 dark:text-slate-500 hover:text-orange-400 transition-all">
                      <Edit3 size={15} />
                    </button>
                    <button onClick={() => handleDelete(project._id, project.name)} className="p-2 text-neutral-500 dark:text-slate-500 hover:text-red-500 transition-all">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[9px] font-black px-2 py-0.5 bg-orange-500/10 text-orange-500 rounded-md border border-orange-500/20 uppercase tracking-tighter">
                    ID: {project._id.slice(-6)}
                  </span>

                  {project.client_name && (
                    <span className="text-[9px] font-black px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-md border border-emerald-500/20 uppercase tracking-tighter">
                      {project.client_name}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold mb-1 truncate">{project.name}</h3>
                <p className="text-neutral-500 dark:text-slate-500 text-[11px] line-clamp-2 h-8 mb-6">
                  {project.description || "No description."}
                </p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-500 dark:text-slate-400 uppercase">
                    <Calendar size={14} className="text-red-500" /> Deadline:
                    <span className={new Date(project.deadline) < new Date() ? "text-red-400" : "text-[var(--foreground)]"}>
                      {project.deadline ? new Date(project.deadline).toLocaleDateString() : "Not set"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-500 dark:text-slate-400 uppercase">
                    <Users size={14} className="text-orange-500" />
                    {Array.isArray(project.assigned_agents) ? project.assigned_agents.length : 0} Agents Assigned
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-neutral-200 dark:border-slate-800/50">
                  <span className="text-[9px] text-neutral-500 dark:text-slate-600 font-bold uppercase tracking-widest">
                    Created: {new Date(project.created_at).toLocaleDateString()}
                  </span>

                  <Link
                    href={`/logistique/tasks/list?projectId=${project._id}&projectName=${encodeURIComponent(project.name)}`}
                    className="p-2.5 bg-neutral-100 dark:bg-slate-800 rounded-xl text-neutral-500 dark:text-slate-400 hover:text-orange-500 hover:bg-orange-500/10 transition-all"
                  >
                    <ArrowRight size={18} />
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-slate-950/90 backdrop-blur-md p-4">
          <div className="bg-[var(--background)] w-full max-w-md rounded-[2.5rem] border border-neutral-200 dark:border-slate-800 shadow-2xl">
            
            <div className="p-6 border-b border-neutral-200 dark:border-slate-800 flex justify-between items-center bg-[var(--card)]">
              <h2 className="text-xl font-black uppercase italic tracking-tighter">
                {editingProject ? "Update" : "New"} <span className="text-orange-500">Project</span>
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 dark:text-slate-500 hover:text-[var(--foreground)]">
                <X size={20}/>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">

              <input
                type="text"
                className="w-full bg-[var(--card)] border border-neutral-200 dark:border-slate-800 p-4 rounded-2xl text-sm font-bold focus:border-orange-500 outline-none text-[var(--foreground)]"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />

              <input
                type="date"
                className="w-full bg-[var(--card)] border border-neutral-200 dark:border-slate-800 p-4 rounded-2xl text-sm font-bold focus:border-orange-500 outline-none text-[var(--foreground)]"
                value={formData.deadline}
                onChange={(e) => setFormData({...formData, deadline: e.target.value})}
              />

              <button type="submit" className="w-full py-4 bg-orange-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-orange-700">
                {editingProject ? "Save Changes" : "Launch Project"}
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;