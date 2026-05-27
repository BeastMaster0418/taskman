export type ApiErrorResponse = {
  code: string;
  message: string;
  details?: Record<string, string[]>;
};

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string;
};

export type LoginResponse = {
  user: CurrentUser;
};

export type HomeSummary = {
  taskTotal: number;
  taskOpen: number;
  taskOverdue: number;
};

export type TaskStatus = "todo" | "doing" | "done";

export type TaskListItem = {
  id: string;
  title: string;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskDetail = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskListResponse = {
  results: TaskListItem[];
  count: number;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
  dueDate?: string | null;
};

export type UpdateTaskInput = {
  title?: string;
  description?: string;
  status?: TaskStatus;
  dueDate?: string | null;
};
