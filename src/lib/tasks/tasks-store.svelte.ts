import {
  createSeedTasks,
  createTaskId,
  parseStoredState,
  serializeState,
  TASKS_STORAGE_KEY,
} from "./storage.js";
import type { Task, TaskInput, TaskStatus } from "./types.js";

/**
 * Store externo basado en runes. Se inicializa en el navegador tras el montaje
 * para no leer `localStorage` durante el render del servidor.
 */
class TaskStore {
  tasks = $state<Task[]>([]);
  ready = $state(false);
  #initialized = false;
  #listener = (event: StorageEvent) => {
    if (event.key !== TASKS_STORAGE_KEY) return;
    const parsed = parseStoredState(event.newValue);
    this.tasks = parsed ? parsed.tasks : [];
    if (!parsed) this.#persist();
  };

  /** Carga desde localStorage o crea los datos de ejemplo la primera vez. */
  init(): void {
    if (this.#initialized || typeof window === "undefined") return;
    this.#initialized = true;
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    } catch {
      raw = null;
    }
    if (raw === null) {
      this.tasks = createSeedTasks();
      this.#persist();
    } else {
      const parsed = parseStoredState(raw);
      this.tasks = parsed ? parsed.tasks : [];
      if (!parsed) this.#persist();
    }
    this.ready = true;
    window.addEventListener("storage", this.#listener);
  }

  #persist(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(TASKS_STORAGE_KEY, serializeState(this.tasks));
    } catch {
      // Si el almacenamiento no está disponible o está lleno, la app sigue en memoria.
    }
  }

  #replace(tasks: Task[]): void {
    this.tasks = tasks;
    this.#persist();
  }

  add(input: TaskInput, now: Date = new Date()): Task {
    const timestamp = now.toISOString();
    const task: Task = {
      id: createTaskId(),
      title: input.title,
      notes: input.notes,
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate,
      createdAt: timestamp,
      updatedAt: timestamp,
      completedAt: input.status === "completada" ? timestamp : null,
    };
    this.#replace([...this.tasks, task]);
    return task;
  }

  update(id: string, input: TaskInput, now: Date = new Date()): Task | null {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1) return null;
    const current = this.tasks[index];
    const timestamp = now.toISOString();
    const updated: Task = {
      ...current,
      title: input.title,
      notes: input.notes,
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate,
      updatedAt: timestamp,
      completedAt: input.status === "completada" ? (current.completedAt ?? timestamp) : null,
    };
    const next = [...this.tasks];
    next[index] = updated;
    this.#replace(next);
    return updated;
  }

  setStatus(id: string, status: TaskStatus, now: Date = new Date()): void {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1) return;
    const current = this.tasks[index];
    const timestamp = now.toISOString();
    const next = {
      ...current,
      status,
      updatedAt: timestamp,
      completedAt: status === "completada" ? timestamp : null,
    };
    const tasks = [...this.tasks];
    tasks[index] = next;
    this.#replace(tasks);
  }

  toggleCompleted(id: string, now: Date = new Date()): void {
    const current = this.tasks.find((task) => task.id === id);
    if (!current) return;
    this.setStatus(id, current.status === "completada" ? "pendiente" : "completada", now);
  }

  remove(id: string): void {
    this.#replace(this.tasks.filter((task) => task.id !== id));
  }

  clearCompleted(): void {
    this.#replace(this.tasks.filter((task) => task.status !== "completada"));
  }

  resetToSeed(now: Date = new Date()): void {
    this.#replace(createSeedTasks(now));
  }

  clearAll(): void {
    this.#replace([]);
  }

  getById(id: string): Task | null {
    const task = this.tasks.find((item) => item.id === id);
    return task ? { ...task } : null;
  }
}

export const taskStore = new TaskStore();

export function initTaskStore(): void {
  taskStore.init();
}
