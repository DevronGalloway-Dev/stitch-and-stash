import "./styles/theme.css";
import {
  addYarn,
  adjustSkeins,
  createProject,
  deleteProject,
  deleteYarn,
  fetchProjects,
  fetchYarn,
  updateProjectCounters,
} from "./api/crochetApi";
import type { CrochetProject, YarnSkein } from "./types/crochet";
import {
  downloadStashBackup,
  FREE_PROJECT_LIMIT,
  FREE_YARN_LIMIT,
  isProUnlocked,
  restoreStashBackup,
  toggleScreenWakeLock,
  unlockProWithCode,
} from "./utils/appFeatures";
import { renderGuideTab } from "./views/guideView";
import { renderProjectsTab } from "./views/projectsView";
import { renderYarnTab } from "./views/yarnView";

let projectsState: CrochetProject[] = [];
let yarnState: YarnSkein[] = [];
let activeTab: "projects" | "yarn" | "guide" = "projects";

function openProModal(): void {
  const modal = document.querySelector<HTMLDivElement>("#pro-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.style.display = "block";
}

function closeProModal(): void {
  const modal = document.querySelector<HTMLDivElement>("#pro-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.style.display = "none";
}

function renderActiveView(): void {
  const projectsEl = document.querySelector<HTMLElement>("#projects-view");
  const yarnEl = document.querySelector<HTMLElement>("#yarn-view");
  const guideEl = document.querySelector<HTMLElement>("#guide-view");

  projectsEl?.classList.toggle("hidden", activeTab !== "projects");
  yarnEl?.classList.toggle("hidden", activeTab !== "yarn");
  guideEl?.classList.toggle("hidden", activeTab !== "guide");

  if (activeTab === "projects" && projectsEl) {
    projectsEl.innerHTML = renderProjectsTab(projectsState);
    bindProjectsEvents(projectsEl);
  } else if (activeTab === "yarn" && yarnEl) {
    yarnEl.innerHTML = renderYarnTab(yarnState);
    bindYarnEvents(yarnEl);
  } else if (activeTab === "guide" && guideEl) {
    guideEl.innerHTML = renderGuideTab();
  }
}

function bindProjectsEvents(container: HTMLElement): void {
  const form = container.querySelector<HTMLFormElement>("#new-project-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!isProUnlocked() && projectsState.length >= FREE_PROJECT_LIMIT) {
      openProModal();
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
    projectsState = [created, ...projectsState];
    renderActiveView();
  });

  container.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      const proj = projectsState.find((p) => p.id === id);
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
      projectsState = projectsState.map((p) => (p.id === id ? updated : p));
      renderActiveView();
    });
  });

  container.querySelectorAll<HTMLButtonElement>(".save-note-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const proj = projectsState.find((p) => p.id === id);
      if (!proj || !id) return;

      const noteInput = container.querySelector<HTMLInputElement>(`.note-input[data-id="${id}"]`);
      const nextNote = noteInput?.value.trim() || "";

      const updated = await updateProjectCounters(id, {
        currentRow: proj.currentRow,
        repeatCount: proj.repeatCount,
        pauseNote: nextNote,
        status: proj.status || "IN_PROGRESS",
      });
      projectsState = projectsState.map((p) => (p.id === id ? updated : p));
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
      projectsState = projectsState.filter((p) => p.id !== id);
      renderActiveView();
    });
  });
}

function bindYarnEvents(container: HTMLElement): void {
  const form = container.querySelector<HTMLFormElement>("#new-yarn-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!isProUnlocked() && yarnState.length >= FREE_YARN_LIMIT) {
      openProModal();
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
    yarnState = [created, ...yarnState];
    renderActiveView();
  });

  container.querySelectorAll<HTMLButtonElement>(".yarn-adj").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const delta = Number(btn.dataset.delta || 0);
      if (!id) return;

      const updated = await adjustSkeins(id, delta);
      yarnState = yarnState.map((y) => (y.id === id ? updated : y));
      renderActiveView();
    });
  });

  container.querySelectorAll<HTMLButtonElement>(".yarn-del").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (!id) return;
      await deleteYarn(id);
      yarnState = yarnState.filter((y) => y.id !== id);
      renderActiveView();
    });
  });
}

function initNavigationAndToolbar(): void {
  closeProModal();

  const tabs = document.querySelectorAll<HTMLButtonElement>(".tab-btn");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const next = (tab.dataset.tab as "projects" | "yarn" | "guide") || "projects";
      activeTab = next;
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderActiveView();
    });
  });

  const wakeBtn = document.querySelector<HTMLButtonElement>("#wake-lock-btn");
  const openProBtn = document.querySelector<HTMLButtonElement>("#open-pro-btn");
  const exportBtn = document.querySelector<HTMLButtonElement>("#export-stash-btn");
  const importInput = document.querySelector<HTMLInputElement>("#import-stash-input");

  const closeProBtn = document.querySelector<HTMLButtonElement>("#close-pro-btn");
  const activateProBtn = document.querySelector<HTMLButtonElement>("#activate-pro-btn");
  const proCodeInput = document.querySelector<HTMLInputElement>("#pro-code-input");
  const proFeedback = document.querySelector<HTMLParagraphElement>("#pro-feedback");

  if (isProUnlocked() && openProBtn) {
    openProBtn.textContent = "👑 Pro Unlocked";
  }

  wakeBtn?.addEventListener("click", async () => {
    try {
      const active = await toggleScreenWakeLock();
      wakeBtn.textContent = active
        ? "☀️ Keep Screen Awake: ON"
        : "☀️ Keep Screen Awake: OFF";
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not toggle Wake Lock.");
    }
  });

  exportBtn?.addEventListener("click", () => downloadStashBackup());

  importInput?.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      await restoreStashBackup(file);
      alert("Backup restored! Reloading your projects and yarn stash...");
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to restore backup.");
    }
  });

  openProBtn?.addEventListener("click", openProModal);
  closeProBtn?.addEventListener("click", closeProModal);

  activateProBtn?.addEventListener("click", async () => {
    if (!proCodeInput || !proFeedback) return;
    proFeedback.style.color = "#786860";
    proFeedback.textContent = "Verifying license key...";

    if (await unlockProWithCode(proCodeInput.value)) {
      proFeedback.style.color = "#5c7a6b";
      proFeedback.textContent = "✅ Pro unlocked! Enjoy unlimited projects & yarn.";
      if (openProBtn) openProBtn.textContent = "👑 Pro Unlocked";
      setTimeout(() => closeProModal(), 900);
    } else {
      proFeedback.style.color = "#c94a4a";
      proFeedback.textContent = "❌ Invalid license key.";
    }
  });
}

async function bootstrap(): Promise<void> {
  initNavigationAndToolbar();

[projectsState, yarnState] = await Promise.all([fetchProjects(), fetchYarn()]);
renderActiveView();
}
bootstrap();