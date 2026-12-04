import { SortableContext, useSortable } from "@dnd-kit/sortable";
import TrashIcon from "../Icons/TrashIcon";
import PlusIcon from "../Icons/Plusicon";
import type { Column, Id, Task } from "../types";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import TaskCard from "./TaskCard";

interface Props {
  column: Column;
  deleteColumn: (id: Id) => void;
  updateColumn: (id: Id, title: string) => void;
  createTask: (columnId: Id) => void;
  updateTask: (id: Id, updates: Partial<Task>) => void;
  deleteTask: (id: Id) => void;
  onEditTask?: (task: Task) => void;
  tasks: Task[];
}

function ColumnContainer(props: Props) {
  const {
    column,
    deleteColumn,
    updateColumn,
    createTask,
    tasks,
    deleteTask,
    onEditTask,
  } = props;

  const [editMode, setEditMode] = useState(false);

  const tasksIds = useMemo(() => tasks.map((task) => task.id), [tasks]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
    disabled: editMode,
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
        className="flex h-140 w-80 shrink-0 flex-col rounded-2xl border-2 border-dashed border-indigo-400/60 bg-indigo-500/5"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex h-140 w-80 shrink-0 flex-col rounded-2xl border border-white/10 bg-zinc-900/60 shadow-xl shadow-black/20 backdrop-blur-md"
    >
      <div
        {...attributes}
        {...listeners}
        onClick={() => setEditMode(true)}
        className="group/header flex h-14 cursor-grab items-center justify-between gap-2 rounded-t-2xl border-b border-white/5 px-4 text-left active:cursor-grabbing"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="size-2 shrink-0 rounded-full bg-indigo-400 shadow-[0_0_8px] shadow-indigo-400/60" />

          {!editMode && (
            <span className="truncate text-sm font-semibold tracking-tight text-zinc-100">
              {column.title}
            </span>
          )}
          {editMode && (
            <input
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-zinc-950/80 px-2 py-1 text-sm font-semibold text-zinc-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
              value={column.title}
              onChange={(event) => updateColumn(column.id, event.target.value)}
              autoFocus
              onBlur={() => setEditMode(false)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  setEditMode(false);
                }
              }}
            />
          )}

          <div className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-white/5 px-1.5 text-xs font-medium tabular-nums text-zinc-400 ring-1 ring-inset ring-white/10">
            {tasks.length}
          </div>
        </div>

        <button
          onClick={(event) => {
            event.stopPropagation();
            deleteColumn(column.id);
          }}
          title="Delete column"
          aria-label="Delete column"
          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-zinc-500 opacity-60 transition hover:bg-rose-500/10 hover:text-rose-400 hover:opacity-100 group-hover/header:opacity-100"
        >
          <TrashIcon className="size-4" />
        </button>
      </div>

      <div className="flex min-h-0 grow flex-col gap-2.5 overflow-x-hidden overflow-y-auto p-3">
        <SortableContext items={tasksIds}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              deleteTask={deleteTask}
              onEdit={onEditTask}
            />
          ))}
        </SortableContext>
      </div>

      <div className="p-3 pt-0">
        <button
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-2.5 text-sm font-medium text-zinc-400 transition hover:border-indigo-400/50 hover:bg-indigo-500/10 hover:text-indigo-300"
          onClick={() => createTask(column.id)}
        >
          <PlusIcon className="size-4" />
          Add Task
        </button>
      </div>
    </div>
  );
}

export default ColumnContainer;
