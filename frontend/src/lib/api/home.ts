import { apiFetch } from "./client";
import type { HomeSummary } from "./types";

export async function getHomeSummary(): Promise<HomeSummary> {
  return apiFetch<HomeSummary>("/api/home/summary/");
}
