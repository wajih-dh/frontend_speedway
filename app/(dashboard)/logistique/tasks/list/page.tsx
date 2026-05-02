"use client";
import React, { useState, useEffect, useMemo, Suspense } from "react";
import axios from "axios";
import { useSearchParams } from "next/navigation";
import { 
  Plus, Calendar, CheckCircle2, Loader2, X, FolderKanban, AlertCircle 
} from "lucide-react"; 
import toast from "react-hot-toast";

const API_URL = "http://127.0.0.1:8000/api/tasks/";
const PROJECTS_API = "http://127.0.0.1:8000/api/projects/";

const TaskListContent = () => {
  const searchParams = useSearchParams();
  const urlProjectId = searchParams.get("projectId");
  const urlProjectName = searchParams.get("projectName");

  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL TASKS");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "todo",
    category: "Development",
    dueDate: "",
    project_id: urlProjectId || ""
  });

  useEffect(() => {
    if (urlProjectId) {
      setNewTask(prev => ({ ...prev, project_id: urlProjectId }));
    }
  }, [urlProjectId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const headers = { Authorization: `Bearer ${token}` };
      const [tasksRes, projectsRes] = await Promise.all([
        axios.get(API_URL, { headers }),
        axios.get(PROJECTS_API, { headers })
      ]);

      const sanitizedTasks = tasksRes.data.map((t: any) => ({
        ...t,
        status: t.status?.toString().toLowerCase().trim() || "todo",
        _id: t._id || t.id 
      }));

      setTasks(sanitizedTasks);
      setProjects(projectsRes.data || []);
    } catch (error) {
      toast.error("Erreur de chargement des données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredTasks = useMemo(() => {
    let result = tasks;
    if (urlProjectId) {
      result = tasks.filter(t => t.project_id === urlProjectId);
    }
    if (activeTab === "ALL TASKS") return result;
    const mapping: any = { "TO DO": "todo", "IN PROGRESS": "in_progress", "COMPLETED": "done" };
    return result.filter(t => t.status === mapping[activeTab]);
  }, [tasks, activeTab, urlProjectId]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newTask.title.trim() || !newTask.project_id) {
      return toast.error("Le titre et le projet sont obligatoires");
    }

    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("token");

      const selectedProject = projects.find(p => (p._id || p.id) === newTask.project_id);

      const payload = {
        title: newTask.title.trim(),
        description: newTask.description || "",
        status: newTask.status,
        category: newTask.category,
        dueDate: (newTask.dueDate && newTask.dueDate !== "") ? newTask.dueDate : null,
        project_id: String(newTask.project_id),
        company_id: selectedProject?.company_id || null, 
        priority: "medium",
        order: 0
      };

      const response = await axios.post(API_URL, payload, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      if (response.status === 201 || response.status === 200) {
        toast.success("Mission ajoutée avec succès !");
        setIsModalOpen(false);
        setNewTask({ ...newTask, title: "", description: "", dueDate: "" });
        fetchData();
      }
    } catch (error: any) {
      if (error.response?.status === 422) {
        const details = error.response.data.detail;
        const msg = Array.isArray(details) ? `${details[0].loc[1]}: ${details[0].msg}` : "Données invalides";
        toast.error(`Erreur validation: ${msg}`);
      } else {
        toast.error("Une erreur est survenue lors de l'ajout");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderTaskSection = (title: string, statusKey: string) => {
    const sectionTasks = filteredTasks.filter(t => t.status === statusKey);
    if (sectionTasks.length === 0) return null;

    return (
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5 px-2">
          <div className={`w-1.5 h-5 rounded-full ${statusKey === 'done' ? 'bg-green-500' : statusKey === 'in_progress' ? 'bg-orange-500' : 'bg-orange-500'}`}></div>
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{title}</h2>
          <span className="bg-slate-800 text-slate-500 text-[10px] px-2 py-0.5 rounded-full font-bold">{sectionTasks.length}</span>
        </div>
        <div className="grid gap-3">
          {sectionTasks.map((task) => (
            <div key={task._id} className="flex items-center justify-between p-5 bg-white dark:bg-black border border-slate-200 dark:border-orange-500/20 rounded-[1.5rem] hover:border-orange-500/40 transition-all shadow-sm">
              <div className="flex items-center gap-4 truncate">
                <CheckCircle2 size={22} className={task.status === "done" ? "text-green-500" : "text-slate-300 dark:text-slate-700"} />
                <div className="truncate">
                  <h3 className={`text-[15px] font-bold ${task.status === "done" ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-900 dark:text-white"}`}>{task.title}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Calendar size={13} /> {task.dueDate || "Pas de date"}
                    </p>
                    <p className="text-[11px] text-orange-500/70 font-bold flex items-center gap-1">
                      <FolderKanban size={12}/> {projects.find(p => (p._id || p.id) === task.project_id)?.name || urlProjectName || "Projet"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black p-6 lg:p-10 text-slate-900 dark:text-white font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">
              {urlProjectName || "Mission Center"}<span className="text-orange-500">.</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Logistique / {urlProjectName || "OmniConnect"}</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-3 px-6 py-3.5 bg-orange-500 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:bg-orange-600 active:scale-95 transition-all">
            <Plus size={18} /> New Mission
          </button>
        </div>

        <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-black w-fit rounded-2xl border border-slate-200 dark:border-orange-500/20 mb-10 overflow-x-auto">
          {["ALL TASKS", "TO DO", "IN PROGRESS", "COMPLETED"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeTab === tab ? "bg-orange-500 text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`}>
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange-500" size={40} /></div>
        ) : (
          <div className="animate-in fade-in duration-500">
            {renderTaskSection("Backlog", "todo")}
            {renderTaskSection("In Progress", "in_progress")}
            {renderTaskSection("Terminé", "done")}

            {filteredTasks.length === 0 && (
              <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-orange-500/20 rounded-[2.5rem]">
                <AlertCircle className="mx-auto text-slate-300 dark:text-orange-500 mb-3" size={30} />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Aucune donnée trouvée</p>
              </div>
            )}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/90 backdrop-blur-md p-4">
          <div className="bg-white dark:bg-black w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl border border-slate-200 dark:border-orange-500/20">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">New Mission</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white"><X size={24} /></button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">
              <input 
                type="text" 
                placeholder="Titre de la tâche" 
                className="w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-orange-500/20 p-4 rounded-xl text-slate-900 dark:text-white outline-none focus:border-orange-500 font-bold"
                value={newTask.title} 
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
              />

              <select 
                className="w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-orange-500/20 p-4 rounded-xl text-slate-900 dark:text-white outline-none focus:border-orange-500 font-bold"
                value={newTask.project_id} 
                onChange={(e) => setNewTask({...newTask, project_id: e.target.value})}
              >
                <option value="">Sélectionner un Projet</option>
                {projects.map(p => (
                  <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="date" 
                  className="bg-slate-50 dark:bg-black border border-slate-200 dark:border-orange-500/20 p-4 rounded-xl text-slate-900 dark:text-white outline-none font-bold"
                  value={newTask.dueDate} 
                  onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                />
                <select 
                  className="bg-slate-50 dark:bg-black border border-slate-200 dark:border-orange-500/20 p-4 rounded-xl text-slate-900 dark:text-white outline-none font-bold"
                  value={newTask.status} 
                  onChange={(e) => setNewTask({...newTask, status: e.target.value})}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-4 bg-orange-500 text-white rounded-xl font-black uppercase tracking-widest text-[11px] shadow-xl hover:bg-orange-600 transition-all mt-4 disabled:opacity-50"
              >
                {isSubmitting ? "Création..." : "Confirmer"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function TaskListPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <Loader2 className="animate-spin text-orange-500" size={40} />
      </div>
    }>
      <TaskListContent />
    </Suspense>
  );
}