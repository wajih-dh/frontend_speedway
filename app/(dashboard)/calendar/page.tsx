"use client";
import React, { useState, useEffect } from "react";
import { 
  ChevronLeft, ChevronRight, Plus, X, 
  Settings, Users, Sparkles,
  Zap, Target, Clock, AlertCircle
} from "lucide-react";

export default function CalendarPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [formData, setFormData] = useState({
    title: "", assigned_to: "", start_date: "", priority: "medium",
  });

  const daysOfWeek = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const [resTasks, resUser, resAgents] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/calendar/my-tasks", { headers: { "Authorization": `Bearer ${token}` }}),
        fetch("http://127.0.0.1:8000/api/users/me", { headers: { "Authorization": `Bearer ${token}` }}),
        fetch("http://127.0.0.1:8000/api/users/agents-list", { headers: { "Authorization": `Bearer ${token}` }})
      ]);
      const dataTasks = await resTasks.json();
      const dataUser = await resUser.json();
      const dataAgents = await resAgents.json();
      setTasks(Array.isArray(dataTasks) ? dataTasks : []);
      setUserRole(dataUser.role);
      setAgents(Array.isArray(dataAgents) ? dataAgents : []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [currentDate]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://127.0.0.1:8000/api/calendar/add", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) { 
        setShowModal(false); 
        fetchData(); 
        setFormData({ title: "", assigned_to: "", start_date: "", priority: "medium" }); 
      }
    } catch (err) { console.error(err); }
  };

  const isAdmin = userRole === "admin" || userRole === "rh";

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-white dark:bg-black">
      <div className="h-16 w-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white dark:bg-black text-black dark:text-white rounded-[3rem] border border-orange-200 dark:border-orange-500/20 overflow-hidden">

      {/* SIDEBAR */}
      <aside className="w-80 border-r border-orange-200 dark:border-orange-500/20 p-8 hidden xl:flex flex-col gap-10 bg-white/70 dark:bg-black/40 backdrop-blur-xl">

        <button 
          onClick={() => setShowModal(true)}
          className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white rounded-xl flex items-center justify-center gap-2 font-bold transition"
        >
          <Plus size={18}/> Nouvelle Mission
        </button>

        <div>
          <h3 className="text-xs uppercase text-orange-500 font-bold mb-4">Équipe</h3>
          <div className="space-y-3">
            {agents.map(a => (
              <div key={a.id} className="p-3 rounded-xl border border-orange-200 dark:border-orange-500/20 hover:bg-orange-100 dark:hover:bg-orange-500/10 transition">
                {a.full_name}
              </div>
            ))}
          </div>
        </div>

      </aside>

      {/* MAIN */}
      <main className="flex-1 flex flex-col">

        <header className="h-20 flex items-center justify-between px-8 border-b border-orange-200 dark:border-orange-500/20">
          <h2 className="text-3xl font-bold">
            {currentDate.toLocaleString('fr-FR', { month: 'long' })}
            <span className="ml-3 text-orange-500">{year}</span>
          </h2>

          <div className="flex gap-2">
            <button onClick={() => setCurrentDate(new Date(year, month - 1))} className="p-2 hover:bg-orange-100 dark:hover:bg-orange-500/10 rounded">
              <ChevronLeft />
            </button>
            <button onClick={() => setCurrentDate(new Date(year, month + 1))} className="p-2 hover:bg-orange-100 dark:hover:bg-orange-500/10 rounded">
              <ChevronRight />
            </button>
          </div>
        </header>

        <div className="p-6 grid grid-cols-7 gap-3 flex-1 overflow-y-auto">
          {daysOfWeek.map(day => (
            <div key={day} className="text-center text-xs text-orange-500 font-bold">{day}</div>
          ))}

          {[...Array(startOffset)].map((_, i) => <div key={i}></div>)}

          {[...Array(daysInMonth)].map((_, i) => {
            const dayNum = i + 1;

            const dayTasks = tasks.filter(t => {
              const d = new Date(t.start_date);
              return d.getDate() === dayNum && d.getMonth() === month && d.getFullYear() === year;
            });

            return (
              <div key={dayNum} className="min-h-[120px] p-3 rounded-xl border border-orange-200 dark:border-orange-500/20 hover:bg-orange-50 dark:hover:bg-orange-500/10 transition">

                <div className="flex justify-between">
                  <span className="font-bold text-orange-500">{dayNum}</span>

                  {isAdmin && (
                    <button 
                      onClick={() => {
                        const dateStr = `${year}-${(month+1).toString().padStart(2,'0')}-${dayNum.toString().padStart(2,'0')}`;
                        setFormData({...formData, start_date: dateStr});
                        setShowModal(true);
                      }}
                      className="text-orange-500"
                    >
                      <Plus size={14}/>
                    </button>
                  )}
                </div>

                <div className="mt-2 space-y-1">
                  {dayTasks.map((t, idx) => (
                    <div key={idx} className="text-xs bg-orange-500 text-white px-2 py-1 rounded">
                      {t.title}
                    </div>
                  ))}
                </div>

              </div>
            );
          })}
        </div>

      </main>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="bg-white dark:bg-black p-8 rounded-2xl w-full max-w-md border border-orange-200 dark:border-orange-500/20">

            <div className="flex justify-between mb-6">
              <h2 className="text-xl font-bold text-orange-500">Ajouter mission</h2>
              <button onClick={() => setShowModal(false)}><X/></button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">

              <input
                required
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                placeholder="Titre"
                className="w-full p-3 border rounded bg-transparent border-orange-200 dark:border-orange-500/20"
              />

              <select
                required
                value={formData.assigned_to}
                onChange={e => setFormData({...formData, assigned_to: e.target.value})}
                className="w-full p-3 border rounded bg-transparent border-orange-200 dark:border-orange-500/20"
              >
                <option value="">Agent</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.full_name}</option>)}
              </select>

              <input
                type="date"
                required
                value={formData.start_date}
                onChange={e => setFormData({...formData, start_date: e.target.value})}
                className="w-full p-3 border rounded bg-transparent border-orange-200 dark:border-orange-500/20"
              />

              <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded font-bold">
                Ajouter
              </button>

            </form>

          </div>
        </div>
      )}
    </div>
  );
}