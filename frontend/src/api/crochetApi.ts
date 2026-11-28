import type { CrochetProject, ProjectStatus, YarnSkein } from "../types/crochet";

const API_HOST = window.location.hostname || "localhost";
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? `http://${API_HOST}:8082/api/crochet`;

const PROJECTS_KEY = "stitch_stash_projects_v1";
const YARN_KEY = "stitch_stash_yarn_v1";

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): T {
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Connection error" }));
    throw new Error(err.error || `Error ${res.status}`);
  }
  return res.json();
}

export async function fetchProjects(): Promise<CrochetProject[]> {
  try {
    const res = await fetch(`${BASE_URL}/projects`, {
      signal: AbortSignal.timeout(2000),
    });
    const data = await handleResponse<CrochetProject[]>(res);
    return writeLocal(PROJECTS_KEY, data);
  } catch {
    return readLocal<CrochetProject[]>(PROJECTS_KEY, []);
  }
}

export async function createProject(payload: {
  name: string;
  hookSize: string;
  yarnDetails: string;
  patternUrl: string;
  targetRows: number;
  pauseNote: string;
}): Promise<CrochetProject> {
  try {
    const res = await fetch(`${BASE_URL}/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2000),
    });
    const created = await handleResponse<CrochetProject>(res);
    const current = readLocal<CrochetProject[]>(PROJECTS_KEY, []);
    writeLocal(PROJECTS_KEY, [created, ...current]);
    return created;
  } catch {
    const offlineProject = {
      id: crypto.randomUUID(),
      name: payload.name,
      hookSize: payload.hookSize,
      yarnDetails: payload.yarnDetails,
      patternUrl: payload.patternUrl,
      targetRows: payload.targetRows,
      currentRow: 0,
      repeatCount: 0,
      pauseNote: payload.pauseNote,
      status: "IN_PROGRESS" as ProjectStatus,
      updatedAt: new Date().toISOString(),
    } as CrochetProject;

    const current = readLocal<CrochetProject[]>(PROJECTS_KEY, []);
    writeLocal(PROJECTS_KEY, [offlineProject, ...current]);
    return offlineProject;
  }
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
  try {
    const res = await fetch(`${BASE_URL}/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2000),
    });
    const updated = await handleResponse<CrochetProject>(res);
    const list = readLocal<CrochetProject[]>(PROJECTS_KEY, []).map((p) =>
      p.id === id ? updated : p
    );
    writeLocal(PROJECTS_KEY, list);
    return updated;
  } catch {
    const list = readLocal<CrochetProject[]>(PROJECTS_KEY, []);
    let updatedItem: CrochetProject | null = null;
    const nextList = list.map((p) => {
      if (p.id !== id) return p;
      updatedItem = {
        ...p,
        currentRow: payload.currentRow,
        repeatCount: payload.repeatCount,
        pauseNote: payload.pauseNote,
        status: payload.status,
        updatedAt: new Date().toISOString(),
      };
      return updatedItem;
    });
    writeLocal(PROJECTS_KEY, nextList);
    if (!updatedItem) throw new Error("Project not found");
    return updatedItem;
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const res = await fetch(`${BASE_URL}/projects/${id}`, {
      method: "DELETE",
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) throw new Error("Failed to delete project");
  } catch {
    // Fall through to local delete
  }
  const nextList = readLocal<CrochetProject[]>(PROJECTS_KEY, []).filter(
    (p) => p.id !== id
  );
  writeLocal(PROJECTS_KEY, nextList);
}

export async function fetchYarn(): Promise<YarnSkein[]> {
  try {
    const res = await fetch(`${BASE_URL}/yarn`, {
      signal: AbortSignal.timeout(2000),
    });
    const data = await handleResponse<YarnSkein[]>(res);
    return writeLocal(YARN_KEY, data);
  } catch {
    return readLocal<YarnSkein[]>(YARN_KEY, []);
  }
}

export async function addYarn(payload: {
  brand: string;
  colorName: string;
  weightCategory: string;
  dyeLot: string;
  skeinsOwned: number;
  yardsPerSkein: number;
}): Promise<YarnSkein> {
  try {
    const res = await fetch(`${BASE_URL}/yarn`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2000),
    });
    const created = await handleResponse<YarnSkein>(res);
    const current = readLocal<YarnSkein[]>(YARN_KEY, []);
    writeLocal(YARN_KEY, [created, ...current]);
    return created;
  } catch {
    const offlineYarn = {
      id: crypto.randomUUID(),
      brand: payload.brand,
      colorName: payload.colorName,
      weightCategory: payload.weightCategory,
      dyeLot: payload.dyeLot,
      skeinsOwned: payload.skeinsOwned,
      yardsPerSkein: payload.yardsPerSkein,
    } as YarnSkein;

    const current = readLocal<YarnSkein[]>(YARN_KEY, []);
    writeLocal(YARN_KEY, [offlineYarn, ...current]);
    return offlineYarn;
  }
}

export async function adjustSkeins(
  id: string,
  delta: number
): Promise<YarnSkein> {
  try {
    const res = await fetch(`${BASE_URL}/yarn/${id}/adjust?delta=${delta}`, {
      method: "PUT",
      signal: AbortSignal.timeout(2000),
    });
    const updated = await handleResponse<YarnSkein>(res);
    const list = readLocal<YarnSkein[]>(YARN_KEY, []).map((y) =>
      y.id === id ? updated : y
    );
    writeLocal(YARN_KEY, list);
    return updated;
  } catch {
    const list = readLocal<YarnSkein[]>(YARN_KEY, []);
    let updatedItem: YarnSkein | null = null;
    const nextList = list.map((y) => {
      if (y.id !== id) return y;
      updatedItem = {
        ...y,
        skeinsOwned: Math.max(0, y.skeinsOwned + delta),
      };
      return updatedItem;
    });
    writeLocal(YARN_KEY, nextList);
    if (!updatedItem) throw new Error("Yarn not found");
    return updatedItem;
  }
}

export async function deleteYarn(id: string): Promise<void> {
  try {
    const res = await fetch(`${BASE_URL}/yarn/${id}`, {
      method: "DELETE",
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) throw new Error("Failed to delete yarn");
  } catch {
    // Fall through to local delete
  }
  const nextList = readLocal<YarnSkein[]>(YARN_KEY, []).filter(
    (y) => y.id !== id
  );
  writeLocal(YARN_KEY, nextList);
}



