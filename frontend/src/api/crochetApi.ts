import type { CrochetProject, ProjectStatus, YarnSkein } from "../types/crochet";

// Dynamically uses localhost or your PC's Wi-Fi IP so her phone connects seamlessly
const API_HOST = window.location.hostname || "localhost";
const BASE_URL = `http://${API_HOST}:8082/api/crochet`;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Connection error" }));
    throw new Error(err.error || `Error ${res.status}`);
  }
  return res.json();
}

export async function fetchProjects(): Promise<CrochetProject[]> {
  const res = await fetch(`${BASE_URL}/projects`);
  return handleResponse<CrochetProject[]>(res);
}

export async function createProject(payload: {
  name: string;
  hookSize: string;
  yarnDetails: string;
  patternUrl: string;
  targetRows: number;
  pauseNote: string;
}): Promise<CrochetProject> {
  const res = await fetch(`${BASE_URL}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<CrochetProject>(res);
}

export async function updateProjectCounters(
  id: string,
  payload: {
    currentRow: number;
    repeatCount: number;
    pauseNote: string;
    status: ProjectStatus;
  }
): Promise<CrochetProject> {
  const res = await fetch(`${BASE_URL}/projects/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<CrochetProject>(res);
}

export async function deleteProject(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/projects/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete project");
}

export async function fetchYarn(): Promise<YarnSkein[]> {
  const res = await fetch(`${BASE_URL}/yarn`);
  return handleResponse<YarnSkein[]>(res);
}

export async function addYarn(payload: {
  brand: string;
  colorName: string;
  weightCategory: string;
  dyeLot: string;
  skeinsOwned: number;
  yardsPerSkein: number;
}): Promise<YarnSkein> {
  const res = await fetch(`${BASE_URL}/yarn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<YarnSkein>(res);
}

export async function adjustSkeins(id: string, delta: number): Promise<YarnSkein> {
  const res = await fetch(`${BASE_URL}/yarn/${id}/adjust?delta=${delta}`, {
    method: "PUT",
  });
  return handleResponse<YarnSkein>(res);
}

export async function deleteYarn(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/yarn/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete yarn");
}

