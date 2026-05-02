"use client";
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Calendar, Loader2, User, FolderKanban,
  Clock, Check, MoreHorizontal, Kanban,
  AlertCircle, Timer, Users
} from "lucide-react";
import toast from "react-hot-toast";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";

interface Task {
  _id: string;
  title: string;
  status: string;
  due_date: string;
  created_at?: string;
  project_id?: string;
  created_by_name?: string;
  acceptance_status: string;
  assigned_agents?: string[];
}

/* ---------- TRACKER ---------- */
const DeadlineTracker = ({ dueDate, createdAt }: { dueDate: string; createdAt?: string }) => {
  const [percent, setPercent] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");
  const [status, setStatus] = useState<"safe" | "warning" | "danger">("safe");

  useEffect(() => {
    const calculate = () => {
      const now = +new Date();
      const end = +new Date(dueDate);
      const start = createdAt ? +new Date(createdAt) : now - 86400000;

      const total = end - start;
      const elapsed = now - start;
      const diff = end - now;

      let p = Math.min(Math.max((elapsed / total) * 100, 0), 100);
      setPercent(p);

      if (diff <= 0) {
        setTimeLeft("RETARD");
        setStatus("danger");
      } else {
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        setTimeLeft(`${d}j ${h}h ${m}m`);
        setStatus(p > 80 ? "danger" : p > 50 ? "warning" : "safe");
      }
    };

    calculate();
    const interval = setInterval(calculate, 60000);
    return () => clearInterval(interval);
  }, [dueDate, createdAt]);

  return (
    <div className="space-y-2 w-full">
      <div className="flex justify-between items-center px-1">
        <div className={`flex items-center gap-1.5 font-black text-[9px] uppercase ${
          status === 'danger' ? 'text-red-500' : 'text-orange-500'
        }`}>
          <Timer size={11} /> {timeLeft}
        </div>
        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          {Math.round(percent)}%
        </span>
      </div>

      <div className="w-full h-1 bg-slate-200 dark:bg-orange-500/20 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-700 ${
            status === 'danger' ? 'bg-red-500' :
            status === 'warning' ? 'bg-orange-500' :
            'bg-orange-500'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

/* ---------- PAGE ---------- */
const KanbanPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [winReady, setWinReady] = useState(false);

  const API_URL = "http://127.0.0.1:8000/api/tasks/";

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const sanitizedTasks = res.data.map((t: any) => ({
        ...t,
        status: t.status.toLowerCase(),
        acceptance_status: t.acceptance_status || "pending"
      }));

      setTasks(sanitizedTasks);
    } catch {
      toast.error("Erreur de synchronisation");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setWinReady(true);
    fetchData();
  }, [fetchData]);

  const handleAcceptance = async (id: string) => {
    try {
      const token = localStorage.getItem("token");

      setTasks(prev =>
        prev.map(t =>
          t._id === id ? { ...t, acceptance_status: "accepted", status: "in_progress" } : t
        )
      );

      await axios.patch(`${API_URL}${id}/`, {
        acceptance_status: "accepted",
        status: "in_progress"
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Mission enregistrée !");
    } catch {
      toast.error("Échec de l'enregistrement");
      fetchData();
    }
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const task = tasks.find(t => t._id === draggableId);
    if (!task || task.acceptance_status !== "accepted") {
      toast.error("Action impossible");
      return;
    }

    const newStatus = destination.droppableId;

    setTasks(prev => {
      const updated = [...prev];
      const idx = updated.findIndex(t => t._id === draggableId);
      updated[idx].status = newStatus;
      return updated;
    });

    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${API_URL}${draggableId}/`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {
      fetchData();
    }
  };

  const renderColumn = (title: string, id: string) => (
    <Droppable droppableId={id}>
      {(provided, snapshot) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className={`flex-1 min-w-[340px] p-4 rounded-[2.5rem] ${
            snapshot.isDraggingOver ? 'bg-orange-500/5' : ''
          }`}
        >
          <div className="flex items-center gap-3 mb-8 px-4">
            <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_#f97316]"></div>
            <h2 className="text-[12px] font-black text-slate-400 uppercase tracking-widest">{title}</h2>
          </div>

          <div className="space-y-6">
            {tasks.filter(t => t.status === id).map((task, index) => (
              <Draggable key={task._id} draggableId={task._id} index={index}>
                {(p, s) => (
                  <div
                    ref={p.innerRef}
                    {...p.draggableProps}
                    {...p.dragHandleProps}
                    className={`bg-white dark:bg-black p-6 rounded-[2.2rem] border border-slate-200 dark:border-orange-500/20 shadow-2xl transition-all ${
                      s.isDragging
                        ? 'rotate-2 scale-105 border-orange-500'
                        : 'hover:border-slate-300 dark:hover:border-orange-500/40'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 pr-2">
                        <h3 className="text-[15px] font-bold text-slate-900 dark:text-slate-100 mb-1">
                          {task.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase">
                          <Calendar size={12} className="text-orange-500" />
                          <span>{task.due_date}</span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-orange-500 font-black text-[10px]">
                        {task.created_by_name?.charAt(0) || "A"}
                      </div>
                    </div>

                    <div className="mb-5">
                      <DeadlineTracker dueDate={task.due_date} createdAt={task.created_at} />
                    </div>

                    {task.acceptance_status !== "accepted" ? (
                      <button
                        onClick={() => handleAcceptance(task._id)}
                        className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl text-[11px] font-black uppercase mb-4 transition-all"
                      >
                        ACCEPTER LA MISSION
                      </button>
                    ) : (
                      <div className="w-full py-2 mb-4 flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-[10px] font-black uppercase">
                        <Check size={14} /> Mission Active
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                      <div className="flex items-center gap-2 bg-slate-100/50 dark:bg-slate-900/50 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800">
                        <Users size={12} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-600 dark:text-slate-300">
                          {task.assigned_agents?.length || 1}
                        </span>
                      </div>
                      <FolderKanban size={14} className="text-slate-400 dark:text-slate-600" />
                    </div>

                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        </div>
      )}
    </Droppable>
  );

  if (!winReady) return null;

  return (
    <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-white p-10">
      <div className="max-w-[1700px] mx-auto">
        <DragDropContext onDragEnd={onDragEnd}>
          {loading ? (
            <div className="flex justify-center py-40">
              <Loader2 className="animate-spin text-orange-500" size={48} />
            </div>
          ) : (
            <div className="flex gap-8 overflow-x-auto pb-10">
              {renderColumn("Todo", "todo")}
              {renderColumn("Progress", "in_progress")}
              {renderColumn("Review", "review")}
              {renderColumn("Done", "done")}
            </div>
          )}
        </DragDropContext>
      </div>
    </div>
  );
};

export default KanbanPage;

