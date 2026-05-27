import { apiFetch } from "./client";
import type {
  CreateTaskInput,
  TaskDetail,
  TaskListResponse,
  TaskStatus,
  UpdateTaskInput,
} from "./types";

export type { TaskStatus };

type ListTasksParams = {
  status?: TaskStatus;
  page?: number;
};

export async function listTasks(
  params?: ListTasksParams
): Promise<TaskListResponse> {
  return apiFetch<TaskListResponse>("/api/tasks/", { params });
}

export async function getTask(id: string): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(`/api/tasks/${id}/`);
}

export async function createTask(input: CreateTaskInput): Promise<TaskDetail> {
  return apiFetch<TaskDetail>("/api/tasks/", {
    method: "POST",
    body: input,
  });
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput
): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(`/api/tasks/${id}/`, {
    method: "PATCH",
    body: input,
  });
}

export async function deleteTask(id: string): Promise<void> {
  return apiFetch<void>(`/api/tasks/${id}/`, { method: "DELETE" });
}
