import {
  addYarn,
  adjustSkeins,
  createProject,
  deleteProject,
  deleteYarn,
  updateProjectCounters,
} from "../api/crochetApi";
import type { CrochetProject, YarnSkein } from "../types/crochet";
import {
  FREE_PROJECT_LIMIT,
  FREE_YARN_LIMIT,
  isProUnlocked,
} from "./appFeatures";

export function bindProjectsEvents(
  container: HTMLElement,
  getProjects: () => CrochetProject[],
  setProjects: (next: CrochetProject[]) => void,
  onOpenPro: () => void,
  onRerender: () => void
): void {
  const form = container.querySelector<HTMLFormElement>("#new-project-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!isProUnlocked() && getProjects().length >= FREE_PROJECT_LIMIT) {
      onOpenPro();
      return;
    }

    const name = container.querySelector<HTMLInputElement>("#proj-name")?.value.trim() || "";
    const hookSize = container.querySelector<HTMLInputElement>("#proj-hook")?.value.trim() || "";
    const targetRows = Number(container.querySelector<HTMLInputElement>("#proj-target")?.value || 0);
    const yarnDetails = container.querySelector<HTMLInputElement>("#proj-yarn")?.value.trim() || "";
    const patternUrl = container.querySelector<HTMLInputElement>("#proj-url")?.value.trim() || "";
    const pauseNote = container.querySelector<HTMLInputElement>("#proj-note")?.value.trim() || "";

    if (!name) return;
    const created = await createProject({
      name,
      hookSize,
      yarnDetails,
      patternUrl,
      targetRows,
      pauseNote,
    });
    setProjects([created, ...getProjects()]);
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      const proj = getProjects().find((p) => p.id === id);
      if (!proj || !id) return;

      let nextRow = proj.currentRow;
      let nextRep = proj.repeatCount;

      if (action === "row-plus") nextRow += 1;
      if (action === "row-minus") nextRow = Math.max(0, nextRow - 1);
      if (action === "rep-plus") nextRep += 1;
      if (action === "rep-reset") nextRep = 0;

      const updated = await updateProjectCounters(id, {
        currentRow: nextRow,
        repeatCount: nextRep,
        pauseNote: proj.pauseNote || "",
        status: proj.status || "IN_PROGRESS",
      });
      setProjects(getProjects().map((p) => (p.id === id ? updated : p)));
      onRerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>(".save-note-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const proj = getProjects().find((p) => p.id === id);
      if (!proj || !id) return;

      const noteInput = container.querySelector<HTMLInputElement>(`.note-input[data-id="${id}"]`);
      const nextNote = noteInput?.value.trim() || "";

      const updated = await updateProjectCounters(id, {
        currentRow: proj.currentRow,
        repeatCount: proj.repeatCount,
        pauseNote: nextNote,
        status: proj.status || "IN_PROGRESS",
      });
      setProjects(getProjects().map((p) => (p.id === id ? updated : p)));
      btn.textContent = "Saved!";
      setTimeout(() => {
        btn.textContent = "Save";
      }, 1000);
    });
  });

  container.querySelectorAll<HTMLButtonElement>(".del-proj-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (!id) return;
      await deleteProject(id);
      setProjects(getProjects().filter((p) => p.id !== id));
      onRerender();
    });
  });
}

export function bindYarnEvents(
  container: HTMLElement,
  getYarn: () => YarnSkein[],
  setYarn: (next: YarnSkein[]) => void,
  onOpenPro: () => void,
  onRerender: () => void
): void {
  const form = container.querySelector<HTMLFormElement>("#new-yarn-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!isProUnlocked() && getYarn().length >= FREE_YARN_LIMIT) {
      onOpenPro();
      return;
    }

    const brand = container.querySelector<HTMLInputElement>("#yarn-brand")?.value.trim() || "";
    const colorName = container.querySelector<HTMLInputElement>("#yarn-color")?.value.trim() || "";
    const weightCategory = container.querySelector<HTMLSelectElement>("#yarn-weight")?.value || "4 - Worsted";
    const dyeLot = container.querySelector<HTMLInputElement>("#yarn-lot")?.value.trim() || "";
    const skeinsOwned = Number(container.querySelector<HTMLInputElement>("#yarn-skeins")?.value || 1);
    const yardsPerSkein = Number(container.querySelector<HTMLInputElement>("#yarn-yards")?.value || 0);

    if (!brand || !colorName) return;
    const created = await addYarn({
      brand,
      colorName,
      weightCategory,
      dyeLot,
      skeinsOwned,
      yardsPerSkein,
    });
    setYarn([created, ...getYarn()]);
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>(".yarn-adj").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const delta = Number(btn.dataset.delta || 0);
      if (!id) return;

      const updated = await adjustSkeins(id, delta);
      setYarn(getYarn().map((y) => (y.id === id ? updated : y)));
      onRerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>(".yarn-del").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (!id) return;
      await deleteYarn(id);
      setYarn(getYarn().filter((y) => y.id !== id));
      onRerender();
    });
  });
}

export function bindGuideEvents(container: HTMLElement): void {
  const swatchIn = container.querySelector<HTMLInputElement>("#gauge-swatch-in");
  const stsInput = container.querySelector<HTMLInputElement>("#gauge-sts");
  const rowsInput = container.querySelector<HTMLInputElement>("#gauge-rows");
  const targetW = container.querySelector<HTMLInputElement>("#gauge-target-w");
  const targetL = container.querySelector<HTMLInputElement>("#gauge-target-l");
  const resultBox = container.querySelector<HTMLDivElement>("#gauge-calc-result");

  const recalculate = (): void => {
    if (!swatchIn || !stsInput || !rowsInput || !targetW || !targetL || !resultBox) return;
    const inches = Math.max(0.1, Number(swatchIn.value || 1));
    const stsPerIn = Number(stsInput.value || 0) / inches;
    const rowsPerIn = Number(rowsInput.value || 0) / inches;

    const totalSts = Math.round(stsPerIn * Number(targetW.value || 0));
    const totalRows = Math.round(rowsPerIn * Number(targetL.value || 0));

    resultBox.innerHTML = `<strong>Starting Width:</strong> ${totalSts} stitches &nbsp;|&nbsp; <strong>Total Length:</strong> ${totalRows} rows`;
  };

  [swatchIn, stsInput, rowsInput, targetW, targetL].forEach((input) => {
    input?.addEventListener("input", recalculate);
  });
}

