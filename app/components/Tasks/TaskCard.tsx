import React from "react";

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: string;
}

const TaskCard = ({ task }: { task: Task }) => {
  return (
    <div className="rounded-sm border border-stroke bg-white p-4 shadow-default dark:border-strokedark dark:bg-boxdark mb-4 cursor-grab active:cursor-grabbing hover:shadow-lg transition">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-black dark:text-white text-sm">
          {task.title}
        </h4>
      </div>
      
      <p className="text-xs text-body dark:text-bodydark line-clamp-2">
        {task.description || "No description provided."}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span
          className={`inline-flex rounded-full py-1 px-3 text-[10px] font-medium 
          ${
            task.priority === "high"
              ? "bg-danger/10 text-danger"
              : task.priority === "medium"
              ? "bg-warning/10 text-warning"
              : "bg-success/10 text-success"
          }`}
        >
          {task.priority}
        </span>
        <span className="text-[10px] text-bodydark2 font-mono">
          #{task.id.slice(-4)}
        </span>
      </div>
    </div>
  );
};

export default TaskCard;