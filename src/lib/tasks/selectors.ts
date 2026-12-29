import { isWithinWeek, todayKey } from "../dates.js";
import type { Task, TaskPriority, TaskStats, TaskStatus } from "./types.js";
import { TASK_PRIORITIES } from "./types.js";

export interface TaskFilters {
  query: string;
  status: "todas" | TaskStatus;
  priority: "todas" | TaskPriority;
  sort: "vencimiento" | "prioridad" | "recientes";
}

export const DEFAULT_FILTERS: TaskFilters = {
  query: "",
  status: "todas",
  priority: "todas",
  sort: "vencimiento",
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  alta: 0,
  media: 1,
  baja: 2,
};

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function matchesQuery(task: Task, query: string): boolean {
  const needle = normalize(query.trim());
  if (!needle) return true;
  return normalize(`${task.title} ${task.notes}`).includes(needle);
}

function compareDueDate(a: Task, b: Task): number {
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

function comparePriority(a: Task, b: Task): number {
  return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
}

function compareRecent(a: Task, b: Task): number {
  return b.createdAt.localeCompare(a.createdAt);
}

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  const filtered = tasks.filter((task) => {
    if (filters.status !== "todas" && task.status !== filters.status) return false;
    if (filters.priority !== "todas" && task.priority !== filters.priority) return false;
    return matchesQuery(task, filters.query);
  });

  return [...filtered].sort((a, b) => {
    // Las completadas siempre van al final, sea cual sea el orden elegido.
    const aCompleted = a.status === "completada" ? 1 : 0;
    const bCompleted = b.status === "completada" ? 1 : 0;
    if (aCompleted !== bCompleted) return aCompleted - bCompleted;

    if (filters.sort === "prioridad") {
      return comparePriority(a, b) || compareDueDate(a, b) || compareRecent(a, b);
    }
    if (filters.sort === "recientes") {
      return compareRecent(a, b);
    }
    return compareDueDate(a, b) || comparePriority(a, b) || compareRecent(a, b);
  });
}

export function getTaskStats(tasks: Task[], now: Date = new Date()): TaskStats {
  const currentDate = todayKey(now);
  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let overdue = 0;
  let dueToday = 0;
  let completedThisWeek = 0;

  for (const task of tasks) {
    if (task.status === "completada") {
      completed += 1;
      if (task.completedAt && isWithinWeek(task.completedAt, now)) completedThisWeek += 1;
      continue;
    }
    if (task.status === "en-curso") inProgress += 1;
    else pending += 1;
    if (task.dueDate) {
      if (task.dueDate < currentDate) overdue += 1;
      else if (task.dueDate === currentDate) dueToday += 1;
    }
  }

  const total = tasks.length;
  return {
    total,
    pending,
    inProgress,
    completed,
    overdue,
    dueToday,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    completedThisWeek,
  };
}

export function getNextTask(tasks: Task[]): Task | null {
  return (
    filterTasks(tasks, { ...DEFAULT_FILTERS, status: "todas", sort: "vencimiento" }).find(
      (task) => task.status !== "completada",
    ) ?? null
  );
}

export function getActiveTasks(tasks: Task[]): Task[] {
  return filterTasks(tasks, { ...DEFAULT_FILTERS, sort: "vencimiento" }).filter(
    (task) => task.status !== "completada",
  );
}

export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const groups: Record<TaskStatus, Task[]> = {
    pendiente: [],
    "en-curso": [],
    completada: [],
  };
  for (const task of tasks) groups[task.status].push(task);
  return groups;
}

export { TASK_PRIORITIES };
