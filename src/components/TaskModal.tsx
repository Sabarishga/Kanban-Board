import { useState } from "react";
import { createPortal } from "react-dom";
import type { Task, TaskPriority } from "../types";

interface TaskModalProps {
  task: Task | null;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
}

const defaultTask: Task = {
  id: "new-task",
  columnId: "todo",
  title: "Task 1",
  description: "Add more context for this task.",
  priority: "Medium",
};

function TaskModal({ task, onClose, onSave }: TaskModalProps) {
  const [draft, setDraft] = useState<Task>(task ?? defaultTask);

  const updateField = <K extends keyof Task>(field: K, value: Task[K]) => {
    setDraft((prevDraft) => ({
      ...prevDraft,
      [field]: value,
    }));
  };

  const handleSave = () => {
    onSave({
      title: draft.title.trim() || defaultTask.title,
      description: draft.description,
      priority: draft.priority,
    });
  };

  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-5 text-left shadow-2xl shadow-black/50"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex min-h-30 flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight text-zinc-100">
              Task details
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="cursor-pointer rounded-lg p-1 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-400">Title</span>
            <input
              className="rounded-lg border border-white/10 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
              value={draft.title}
              autoFocus
              placeholder="Task title"
              onChange={(event) => updateField("title", event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.currentTarget.blur();
                }
              }}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-400">Description</span>
            <textarea
              className="min-h-24 resize-y rounded-lg border border-white/10 bg-zinc-950/60 px-3 py-2 text-sm leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
              value={draft.description}
              placeholder="Describe the task"
              onChange={(event) => updateField("description", event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  onClose();
                  return;
                }

                if (event.key === "Enter" && !event.shiftKey) {
                  event.currentTarget.blur();
                }
              }}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-400">Priority</span>
            <select
              className="cursor-pointer rounded-lg border border-white/10 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
              value={draft.priority}
              onChange={(event) =>
                updateField("priority", event.target.value as TaskPriority)
              }
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </label>

          <div className="mt-1 flex items-center justify-end gap-2 border-t border-white/5 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-zinc-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default TaskModal;
