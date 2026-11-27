export type ProjectStatus = "IN_PROGRESS" | "PAUSED" | "COMPLETED";

export interface CrochetProject {
  id: string;
  name: string;
  hookSize: string;
  yarnDetails: string;
  patternUrl: string;
  currentRow: number;
  targetRows: number;
  repeatCount: number;
  pauseNote: string;
  status: ProjectStatus;
  updatedAt: string;
}

export interface YarnSkein {
  id: string;
  brand: string;
  colorName: string;
  weightCategory: string;
  dyeLot: string;
  skeinsOwned: number;
  yardsPerSkein: number;
}

