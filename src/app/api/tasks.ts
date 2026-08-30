import { apiRequest } from "./client";
import { Task } from "../../types";

// Shape returned by the backend's TaskEntity — field names differ slightly
// from the frontend's Task (assignedTo vs assigneeId) and several fields are
// optional there but required here, so responses are normalized below.
interface BackendTask {
  id: string;
  title: string;
  description: string;
  status: Task["status"];
  priority: Task["priority"];
  clientId?: string;
  assignedTo?: string;
  startDate?: string;
  dueDate?: string;
  type?: Task["type"];
  subtasks: Task["subtasks"];
  comments: Task["comments"];
  commentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

// Backend startDate/dueDate are full timestamps; the UI (and the mock data it
// was built against) expects plain YYYY-MM-DD dates.
function toDateOnly(iso: string): string {
  return iso.slice(0, 10);
}

function toFrontendTask(t: BackendTask): Task {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    clientId: t.clientId || "",
    assigneeId: t.assignedTo || "",
    startDate: toDateOnly(t.startDate || t.createdAt),
    dueDate: t.dueDate ? toDateOnly(t.dueDate) : "",
    type: t.type || "Task",
    subtasks: t.subtasks || [],
    commentsCount: t.commentsCount ?? (t.comments || []).length,
    comments: t.comments,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

function toBackendPayload(task: Partial<Task>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (task.title !== undefined) payload.title = task.title;
  if (task.description !== undefined) payload.description = task.description;
  if (task.status !== undefined) payload.status = task.status;
  if (task.priority !== undefined) payload.priority = task.priority;
  if (task.clientId !== undefined) payload.clientId = task.clientId || null;
  if (task.assigneeId !== undefined) payload.assignedTo = task.assigneeId || null;
  if (task.startDate !== undefined) payload.startDate = task.startDate;
  if (task.dueDate !== undefined) payload.dueDate = task.dueDate;
  if (task.type !== undefined) payload.type = task.type;
  if (task.subtasks !== undefined) payload.subtasks = task.subtasks;
  if (task.comments !== undefined) payload.comments = task.comments;
  return payload;
}

export async function listTasks(): Promise<Task[]> {
  const tasks = await apiRequest<BackendTask[]>("/tasks");
  return tasks.map(toFrontendTask);
}

export async function createTask(
  data: Omit<Task, "id" | "commentsCount" | "updatedAt">,
): Promise<Task> {
  const created = await apiRequest<BackendTask>("/tasks", {
    method: "POST",
    body: JSON.stringify(toBackendPayload(data)),
  });
  return toFrontendTask(created);
}

export async function updateTask(task: Task): Promise<Task> {
  const updated = await apiRequest<BackendTask>(`/tasks/${task.id}`, {
    method: "PUT",
    body: JSON.stringify(toBackendPayload(task)),
  });
  return toFrontendTask(updated);
}

export async function updateTaskStatus(
  taskId: string,
  status: Task["status"],
): Promise<Task> {
  const updated = await apiRequest<BackendTask>(`/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
  return toFrontendTask(updated);
}

export async function deleteTask(taskId: string): Promise<void> {
  await apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
}
