import type { Id, Task } from "../types";
import TrashIcon from "../Icons/TrashIcon";
import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const priorityStyles: Record<Task["priority"], string> = {
  High: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
  Medium: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
  Low: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
};

const priorityDot: Record<Task["priority"], string> = {
  High: "bg-rose-400",
  Medium: "bg-amber-400",
  Low: "bg-emerald-400",
};

function PriorityBadge({ priority }: { priority: Task["priority"] }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${priorityStyles[priority] ?? priorityStyles.Medium}`}
    >
      <span className={`size-1.5 rounded-full ${priorityDot[priority] ?? priorityDot.Medium}`} />
      {priority}
    </span>
  );
}

interface Props {
  task: Task;
  deleteTask: (id: Id) => void;
  onEdit?: (task: Task) => void;
}

function TaskCard({ task, deleteTask, onEdit }: Props) {
  const [mouseIsOver, setMouseIsOver] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="min-h-30 shrink-0 rounded-xl border-2 border-dashed border-indigo-400/60 bg-indigo-500/5"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group relative flex min-h-30 shrink-0 cursor-grab flex-col gap-2 rounded-xl border border-white/10 bg-zinc-800/70 p-3.5 text-left shadow-sm shadow-black/20 transition-[border-color,background-color,box-shadow] hover:border-indigo-400/40 hover:bg-zinc-800 hover:shadow-md hover:shadow-indigo-500/5 active:cursor-grabbing"
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 wrap-break-word text-sm font-semibold leading-snug text-zinc-100">
          {task.title}
        </h3>
        <PriorityBadge priority={task.priority} />
      </div>

      <p className="wrap-break-word text-[13px] leading-relaxed text-zinc-400">
        {task.description || "Add a short description..."}
      </p>

      <div
        className={`mt-auto flex items-center justify-between gap-2 pt-1 ${mouseIsOver ? "" : "invisible"}`}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit?.(task);
          }}
          className="cursor-pointer rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 ring-1 ring-inset ring-white/10 transition hover:bg-indigo-500/20 hover:text-white hover:ring-indigo-400/40"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            deleteTask(task.id);
          }}
          title="Delete task"
          aria-label="Delete task"
          className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-400"
        >
          <TrashIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function TaskCardOverlay({ task }: { task: Task }) {
  return (
    <div className="flex min-h-30 rotate-2 cursor-grabbing flex-col gap-2 rounded-xl border border-indigo-400/60 bg-zinc-800 p-3.5 text-left shadow-2xl shadow-indigo-500/20 ring-1 ring-indigo-400/40">
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 wrap-break-word text-sm font-semibold leading-snug text-zinc-100">
          {task.title}
        </h3>
        <PriorityBadge priority={task.priority} />
      </div>

      <p className="wrap-break-word text-[13px] leading-relaxed text-zinc-400">
        {task.description || "Add a short description..."}
      </p>
    </div>
  );
}

export default TaskCard;
