import Plusicon from "../Icons/Plusicon";
import { useEffect, useMemo, useState } from "react";
import type { Column, Id, Task } from "../types";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import { TaskCardOverlay } from "./TaskCard";
import TaskModal from "./TaskModal";

const STORAGE_KEY = "kanban-board-state-v2";

const defaultColumns: Column[] = [
  { id: "todo", title: "To Do" },
  { id: "in-progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

const defaultTasks: Task[] = [
  {
    id: "task-1",
    columnId: "todo",
    title: "goals",
    description: "Finish the Pending projects",
    priority: "High",
  },
  {
    id: "task-2",
    columnId: "in-progress",
    title: "Projects",
    description: "2 down 1 more to go",
    priority: "Medium",
  },
  {
    id: "task-3",
    columnId: "done",
    title: "Review requirements",
    description: "Hopefully this meets the required expectation",
    priority: "Low",
  },
];

function getInitialColumns() {
  if (typeof window === "undefined") {
    return defaultColumns;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return defaultColumns;
    }

    const parsed = JSON.parse(stored) as { columns?: Column[] };
    return Array.isArray(parsed.columns) && parsed.columns.length > 0
      ? parsed.columns
      : defaultColumns;
  } catch {
    return defaultColumns;
  }
}

function getInitialTasks() {
  if (typeof window === "undefined") {
    return defaultTasks;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return defaultTasks;
    }

    const parsed = JSON.parse(stored) as { tasks?: Task[] };
    return Array.isArray(parsed.tasks) && parsed.tasks.length > 0
      ? parsed.tasks
      : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(getInitialColumns);
  const [tasks, setTasks] = useState<Task[]>(getInitialTasks);
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [taskModal, setTaskModal] = useState<{
    mode: "create" | "edit";
    task: Task | null;
    columnId?: Id;
  } | null>(null);

  const columnIds = useMemo(
    () => columns.map((column) => column.id),
    [columns],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ columns, tasks }),
    );
  }, [columns, tasks]);

  const createTask = (columnId: Id) => {
    const columnTaskCount = tasks.filter((task) => task.columnId === columnId).length;
    const newTask: Task = {
      id: generateId(),
      columnId,
      title: `Task ${columnTaskCount + 1}`,
      description: "Add more context for this task.",
      priority: "Medium",
    };

    setTaskModal({ mode: "create", task: newTask, columnId });
  };

  const openTaskModal = (task: Task) => {
    setTaskModal({ mode: "edit", task });
  };

  const closeTaskModal = () => {
    setTaskModal(null);
  };

  const saveTask = (taskData: Partial<Task>) => {
    if (!taskModal) {
      return;
    }

    const currentTask =
      taskModal.task ??
      ({
        id: generateId(),
        columnId: taskModal.columnId ?? "todo",
        title: "Task",
        description: "",
        priority: "Medium",
      } as Task);

    const normalizedTask = {
      ...currentTask,
      ...taskData,
      title: taskData.title ?? currentTask.title ?? "Task",
      description: taskData.description ?? currentTask.description ?? "",
      priority: taskData.priority ?? currentTask.priority ?? "Medium",
    } as Task;

    if (taskModal.mode === "create") {
      setTasks((prevTasks) => [...prevTasks, normalizedTask]);
    } else {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === currentTask.id ? normalizedTask : task,
        ),
      );
    }

    setTaskModal(null);
  };

  const deleteTask = (id: Id) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

  const updateTask = (id: Id, updates: Partial<Task>) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, ...updates } : task,
      ),
    );
  };

  const createNewColumn = () => {
    const newColumn: Column = {
      id: generateId(),
      title: "New Column",
    };

    setColumns((prevColumns) => [...prevColumns, newColumn]);
  };

  const deleteColumn = (id: Id) => {
    setColumns((prevColumns) =>
      prevColumns.filter((column) => column.id !== id),
    );
    setTasks((prevTasks) => prevTasks.filter((task) => task.columnId !== id));
  };

  const updateColumn = (_id: Id, title: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((column) =>
        column.id === _id ? { ...column, title } : column,
      ),
    );
  };

  const onDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === "Task") {
      setActiveTask(event.active.data.current.task);
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    if (active.data.current?.type === "Task") {
      if (!activeTask) {
        return;
      }
      const activeTaskColumnId = activeTask.columnId;

      if (
        over.data.current?.type !== "Task" ||
        activeTaskColumnId !== over.data.current.task.columnId
      ) {
        return;
      }

      setTasks((prevTasks) => {
        const columnTaskIndices = prevTasks.flatMap((task, index) =>
          task.columnId === activeTaskColumnId ? [index] : [],
        );
        const activeIndex = columnTaskIndices.findIndex(
          (index) => prevTasks[index].id === active.id,
        );
        const overIndex = columnTaskIndices.findIndex(
          (index) => prevTasks[index].id === over.id,
        );

        if (activeIndex === -1 || overIndex === -1) {
          return prevTasks;
        }

        const reorderedTasks = arrayMove(
          columnTaskIndices.map((index) => prevTasks[index]),
          activeIndex,
          overIndex,
        );
        const nextTasks = [...prevTasks];
        columnTaskIndices.forEach((index, taskIndex) => {
          nextTasks[index] = reorderedTasks[taskIndex];
        });
        return nextTasks;
      });
      return;
    }

    if (active.data.current?.type !== "Column") {
      return;
    }

    setColumns((currentColumns) => {
      const activeColumnIndex = currentColumns.findIndex(
        (column) => column.id === active.id,
      );
      const overColumnIndex = currentColumns.findIndex(
        (column) => column.id === over.id,
      );

      if (activeColumnIndex === -1 || overColumnIndex === -1) {
        return currentColumns;
      }

      return arrayMove(currentColumns, activeColumnIndex, overColumnIndex);
    });
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    if (active.data.current?.type !== "Task") {
      return;
    }

    const activeTaskId = active.id as Id;

    if (over.data.current?.type === "Task") {
      setTasks((prevTasks) => {
        const activeIndex = prevTasks.findIndex(
          (task) => task.id === activeTaskId,
        );
        const targetTask = prevTasks.find((task) => task.id === over.id);

        if (
          activeIndex === -1 ||
          !targetTask ||
          (prevTasks[activeIndex].columnId === targetTask.columnId &&
            activeTask?.columnId === targetTask.columnId)
        ) {
          return prevTasks;
        }

        const updatedTasks = [...prevTasks];
        const [movedTask] = updatedTasks.splice(activeIndex, 1);
        const overIndex = updatedTasks.findIndex((task) => task.id === over.id);
        const translatedRect = active.rect.current.translated;
        const insertAfter =
          translatedRect !== null &&
          translatedRect.top + translatedRect.height / 2 >
            over.rect.top + over.rect.height / 2;
        const nextTask = { ...movedTask, columnId: targetTask.columnId };
        updatedTasks.splice(overIndex + Number(insertAfter), 0, nextTask);
        return updatedTasks;
      });
      return;
    }

    if (over.data.current?.type === "Column") {
      setTasks((prevTasks) => {
        const activeIndex = prevTasks.findIndex(
          (task) => task.id === activeTaskId,
        );

        if (
          activeIndex === -1 ||
          prevTasks[activeIndex].columnId === over.id
        ) {
          return prevTasks;
        }

        const updatedTasks = [...prevTasks];
        const [movedTask] = updatedTasks.splice(activeIndex, 1);
        const lastTaskIndex = updatedTasks.reduce(
          (lastIndex, task, index) =>
            task.columnId === over.id ? index : lastIndex,
          -1,
        );
        updatedTasks.splice(lastTaskIndex + 1, 0, {
          ...movedTask,
          columnId: over.id as Id,
        });
        return updatedTasks;
      });
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 border-b border-white/5 bg-zinc-950/60 backdrop-blur-xl">
        <div className="flex items-center justify-center gap-4 px-8 py-4">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Kanban Board
          </h1>
        </div>
      </header>

      <main className="flex-1 overflow-x-auto overflow-y-hidden">
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
      >
        <div className="mx-auto flex w-max items-start gap-5 px-8 py-8">
          <div className="flex items-start gap-5">
            <SortableContext items={columnIds}>
              {columns.map((column) => (
                <ColumnContainer
                  key={column.id}
                  column={column}
                  deleteColumn={deleteColumn}
                  updateColumn={updateColumn}
                  createTask={createTask}
                  deleteTask={deleteTask}
                  updateTask={updateTask}
                  onEditTask={openTaskModal}
                  tasks={tasks.filter((task) => task.columnId === column.id)}
                />
              ))}
            </SortableContext>
          </div>
          <button
            onClick={createNewColumn}
            className="flex h-14 w-72 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/2 text-sm font-medium text-zinc-400 transition hover:border-indigo-400/60 hover:bg-indigo-500/10 hover:text-indigo-300"
          >
            <Plusicon className="size-5" />
            Add Column
          </button>
        </div>

        {createPortal(
          <DragOverlay>
            {activeColumn && (
              <ColumnContainer
                column={activeColumn}
                deleteColumn={deleteColumn}
                updateColumn={updateColumn}
                createTask={createTask}
                deleteTask={deleteTask}
                updateTask={updateTask}
                tasks={tasks.filter(
                  (task) => task.columnId === activeColumn.id,
                )}
              />
            )}
            {activeTask && (
              <TaskCardOverlay task={activeTask} />
            )}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>
      </main>

      {taskModal && (
        <TaskModal
          task={taskModal.task}
          onClose={closeTaskModal}
          onSave={saveTask}
        />
      )}
    </div>
  );
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default KanbanBoard;
