"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users, FolderKanban, CheckSquare, Plane, Calendar,
  Activity, Clock, TrendingUp, ArrowRight, Loader2,
  Briefcase, UserCheck, AlertCircle, Zap, Bell
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid, PieChart, Pie, Cell
} from "recharts";

const API_BASE = "http://127.0.0.1:8000";

// --- Types ---
interface DashboardStats {
  role: "admin" | "employee";
  user: {
    id: string;
    full_name: string;
    email: string;
    status?: string;
    solde_conge?: number;
  };
  stats: Record<string, number>;
  charts: {
    weekly_presence?: Array<{ day: string; date: string; value: number }>;
    weekly_activity?: Array<{ day: string; date: string; value: number }>;
    task_status: Array<{ name: string; value: number; color: string }>;
  };
  recent_tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    assigned_to?: string[];
    project_id?: string;
    created_at?: string;
  }>;
  activities: Array<{
    type: string;
    title: string;
    description: string;
    time?: string;
    icon: string;
    color: string;
  }>;
}

// --- Helpers ---
function formatTimeAgo(iso?: string): string {
  if (!iso) return "Récemment";
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "À l'instant";
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays < 7) return `Il y a ${diffDays}j`;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Bonjour";
  if (h < 18) return "Bon après-midi";
  return "Bonsoir";
}

const statusLabels: Record<string, string> = {
  backlog: "Backlog",
  todo: "À faire",
  in_progress: "En cours",
  review: "Review",
  done: "Terminé",
  refused: "Refusé",
};

const statusColors: Record<string, string> = {
  backlog: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
  todo: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  in_progress: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
  review: "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-400",
  done: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
  refused: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
};

const priorityColors: Record<string, string> = {
  low: "text-slate-400",
  medium: "text-orange-400",
  high: "text-red-500",
};

const activityIcons: Record<string, React.ReactNode> = {
  Users: <Users size={14} />,
  Folder: <FolderKanban size={14} />,
  CheckSquare: <CheckSquare size={14} />,
  Plane: <Plane size={14} />,
};

  const activityColorMap: Record<string, string> = {
  blue: "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white",
  purple: "bg-purple-50 text-purple-500 dark:bg-purple-500/10 dark:text-purple-400",
  green: "bg-green-50 text-green-500 dark:bg-green-500/10 dark:text-green-400",
  orange: "bg-orange-50 text-orange-500 dark:bg-orange-500/10 dark:text-orange-400",
};

// --- Skeleton Loader ---
const SkeletonCard = () => (
  <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm animate-pulse">
    <div className="flex justify-between items-start mb-4">
      <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-700" />
      <div className="w-12 h-5 rounded-lg bg-slate-200 dark:bg-slate-700" />
    </div>
    <div className="w-20 h-4 rounded bg-slate-200 dark:bg-slate-700 mb-2" />
    <div className="w-16 h-8 rounded bg-slate-200 dark:bg-slate-700" />
  </div>
);

// --- Main Page ---
export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Non authentifié");
        setLoading(false);
        return;
      }
      const res = await fetch(`${API_BASE}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Erreur de chargement");
      }
      const json: DashboardStats = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message || "Erreur");
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) return <div className="min-h-screen bg-transparent" />;

  const isAdmin = data?.role === "admin";
  const stats = data?.stats || {};
  const charts = data?.charts || { task_status: [] };
  const activities = data?.activities || [];
  const recentTasks = data?.recent_tasks || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-800 dark:text-white">
            {getGreeting()}, {data?.user.full_name || "..."}
          </h1>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold italic tracking-widest uppercase mt-1">
            {isAdmin ? "Vue Administrateur" : "Vue Employé"} — {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboard}
            className="p-2.5 bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-white/5 text-slate-400 hover:text-orange-500 transition-all shadow-sm"
            title="Actualiser"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Activity size={16} />}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-sm font-bold">
          {error}
        </div>
      )}

      {/* --- Stats Cards --- */}
      {loading || !data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isAdmin ? (
            <>
              <StatCard
                icon={<Users size={20} />}
                label="Membres"
                value={stats.total_users || 0}
                sub={`${stats.online_users || 0} en ligne`}
                color="blue"
                href="/rh/profils"
              />
              <StatCard
                icon={<FolderKanban size={20} />}
                label="Projets"
                value={stats.total_projects || 0}
                sub={`${stats.active_projects || 0} actifs`}
                color="purple"
                href="/projects"
              />
              <StatCard
                icon={<CheckSquare size={20} />}
                label="Tâches"
                value={stats.total_tasks || 0}
                sub={`${stats.tasks_done || 0} terminées`}
                color="green"
                href="/tasks"
              />
              <StatCard
                icon={<Plane size={20} />}
                label="Congés"
                value={stats.pending_conges || 0}
                sub="en attente"
                color="orange"
                href="/rh/conges"
              />
            </>
          ) : (
            <>
              <StatCard
                icon={<CheckSquare size={20} />}
                label="Mes Tâches"
                value={stats.my_tasks_total || 0}
                sub={`${stats.my_tasks_done || 0} terminées`}
                color="blue"
                href="/tasks"
              />
              <StatCard
                icon={<FolderKanban size={20} />}
                label="Mes Projets"
                value={stats.my_projects || 0}
                sub="assignés"
                color="purple"
                href="/projects"
              />
              <StatCard
                icon={<Plane size={20} />}
                label="Solde Congé"
                value={`${stats.solde_conge || 0}j`}
                sub={`${stats.my_pending_conges || 0} en attente`}
                color="orange"
                href="/rh/conges"
              />
              <StatCard
                icon={<Zap size={20} />}
                label="En Cours"
                value={stats.my_tasks_in_progress || 0}
                sub="tâches actives"
                color="green"
                href="/tasks"
              />
            </>
          )}
        </div>
      )}

      {/* --- Charts Row --- */}
      {loading || !data ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 rounded-[2.5rem] bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-white/5 animate-pulse" />
          <div className="h-72 rounded-[2.5rem] bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-white/5 animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] p-6 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">
                  {isAdmin ? "Taux de Présence Hebdo" : "Mon Activité Hebdo"}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  {isAdmin ? "% de présence par jour" : "Tâches terminées par jour"}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-green-500 uppercase">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Live
              </div>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={charts.weekly_presence || charts.weekly_activity || []}>
                  <defs>
                    <linearGradient id="gradMain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.05} />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    width={30}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "16px",
                      border: "none",
                      backgroundColor: "#1e293b",
                      color: "#fff",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fill="url(#gradMain)"
                    dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#fff" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Task Status Chart */}
          <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight mb-1">
              Répartition Tâches
            </h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-6">
              Par statut
            </p>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={charts.task_status.filter((s) => s.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {charts.task_status.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "16px",
                      border: "none",
                      backgroundColor: "#1e293b",
                      color: "#fff",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {charts.task_status.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="font-bold text-slate-500 dark:text-slate-400">{s.name}</span>
                  </div>
                  <span className="font-black text-slate-700 dark:text-slate-200">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- Recent Tasks + Activity Feed --- */}
      {loading || !data ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-[2.5rem] bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-white/5 animate-pulse" />
          <div className="h-80 rounded-[2.5rem] bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-white/5 animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Tasks */}
          <div className="bg-white dark:bg-[#1e293b] rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 dark:border-white/5 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">
                  {isAdmin ? "Tâches Récentes" : "Mes Tâches Récentes"}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  Dernières ajoutées
                </p>
              </div>
              <Link
                href="/tasks"
                className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-slate-400 hover:text-orange-500 transition-all"
              >
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-white/5">
              {recentTasks.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400 font-bold">
                  Aucune tâche trouvée
                </div>
              ) : (
                recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 px-6 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-1.5 h-8 rounded-full ${priorityColors[task.priority] || "text-slate-400"} bg-current opacity-40`} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                          {task.title}
                        </p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                          {task.assigned_to ? task.assigned_to.join(", ") : "Moi"}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase ${statusColors[task.status] || statusColors.backlog}`}>
                      {statusLabels[task.status] || task.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white dark:bg-[#1e293b] rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 dark:border-white/5 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-2">
                  <Bell size={14} className="text-orange-500" />
                  Activités Récentes
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  Flux en temps réel
                </p>
              </div>
            </div>
            <div className="max-h-[320px] overflow-y-auto">
              {activities.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400 font-bold">
                  Aucune activité récente
                </div>
              ) : (
                <div className="divide-y divide-slate-50 dark:divide-white/5">
                  {activities.map((act, i) => (
                    <div
                      key={i}
                      className="p-4 px-6 flex items-start gap-3 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors"
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${activityColorMap[act.color] || activityColorMap.blue}`}>
                        {activityIcons[act.icon] || <Activity size={14} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {act.title}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {act.description}
                        </p>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold shrink-0">
                        {formatTimeAgo(act.time)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- Quick Actions --- */}
      {loading || !data ? null : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickAction href="/rh/profils" icon={<Users size={18} />} label="Membres" color="blue" />
          <QuickAction href="/projects" icon={<FolderKanban size={18} />} label="Projets" color="purple" />
          <QuickAction href="/tasks" icon={<CheckSquare size={18} />} label="Tâches" color="green" />
          <QuickAction href="/rh/conges" icon={<Plane size={18} />} label="Congés" color="orange" />
        </div>
      )}
    </div>
  );
}

// --- Components ---

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub: string;
  color: "blue" | "purple" | "green" | "orange";
  href: string;
}) {
  const themes: Record<string, string> = {
    blue: "text-slate-900 dark:text-white bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20",
    purple: "text-slate-900 dark:text-white bg-purple-50 dark:bg-purple-500/10 border-purple-100 dark:border-purple-500/20",
    green: "text-slate-900 dark:text-white bg-green-50 dark:bg-green-500/10 border-green-100 dark:border-green-500/20",
    orange: "text-slate-900 dark:text-white bg-orange-50 dark:bg-orange-500/10 border-orange-100 dark:border-orange-500/20",
  };

  return (
    <Link href={href}>
      <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[2.5rem] border border-slate-100 dark:border-white/5 relative overflow-hidden group transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer h-full">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-5">
            <div className={`p-3 rounded-2xl border transition-all duration-300 group-hover:scale-110 ${themes[color]}`}>
              {icon}
            </div>
          </div>
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {label}
          </p>
          <h2 className="text-3xl font-black mt-1 text-slate-800 dark:text-white tracking-tighter group-hover:text-blue-500 transition-colors">
            {value}
          </h2>
          <p className="text-[10px] font-bold text-slate-400 mt-1">{sub}</p>
        </div>
        <div className="absolute bottom-0 right-0 w-24 h-24 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
          <div className={`w-full h-full rounded-full ${themes[color].split(" ")[1]}`} />
        </div>
      </div>
    </Link>
  );
}

function QuickAction({
  href,
  icon,
  label,
  color,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  color: "blue" | "purple" | "green" | "orange";
}) {
  const bgMap: Record<string, string> = {
    blue: "hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:border-blue-200 dark:hover:border-blue-500/20",
    purple: "hover:bg-purple-50 dark:hover:bg-purple-500/10 hover:border-purple-200 dark:hover:border-purple-500/20",
    green: "hover:bg-green-50 dark:hover:bg-green-500/10 hover:border-green-200 dark:hover:border-green-500/20",
    orange: "hover:bg-orange-50 dark:hover:bg-orange-500/10 hover:border-orange-200 dark:hover:border-orange-500/20",
  };

  return (
    <Link href={href}>
      <div
        className={`flex items-center gap-3 p-4 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm transition-all hover:shadow-md ${bgMap[color]}`}
      >
        <div className="text-slate-400 group-hover:text-slate-600">{icon}</div>
        <span className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">
          {label}
        </span>
        <ArrowRight size={14} className="ml-auto text-slate-300" />
      </div>
    </Link>
  );
}

