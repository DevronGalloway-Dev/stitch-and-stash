import "./styles/theme.css";
import type { CrochetProject, YarnSkein } from "./types/crochet";
import {
  fetchProjects,
  createProject,
  updateProjectCounters,
  deleteProject,
  fetchYarn,
  addYarn,
  adjustSkeins,
  deleteYarn,
} from "./api/crochetApi";
import { renderProjectsTab } from "./views/projectsView";
import { renderYarnTab } from "./views/yarnView";
import { renderGuideTab } from "./views/guideView";

type TabName = "projects" | "yarn" | "guide";

let activeTab: TabName = "projects";
let projects: CrochetProject[] = [];
let yarnStash: YarnSkein[] = [];

const appView = document.getElementById("app-view") as HTMLElement;
const toastEl = document.getElementById("toast") as HTMLDivElement;

function showToast(msg: string) {
  toastEl.textContent = msg;
  toastEl.style.display = "block";
  setTimeout(() => {
    toastEl.style.display = "none";
  }, 2200);
}

function hapticTap() {
  if ("vibrate" in navigator) navigator.vibrate(25);
}

function renderActiveView() {
  if (activeTab === "projects") {
    appView.innerHTML = renderProjectsTab(projects);
  } else if (activeTab === "yarn") {
    appView.innerHTML = renderYarnTab(yarnStash);
  } else {
    appView.innerHTML = renderGuideTab();
  }
}

async function refreshAllData() {
  try {
    [projects, yarnStash] = await Promise.all([fetchProjects(), fetchYarn()]);
    renderActiveView();
  } catch (err: any) {
    showToast(err.message || "Could not connect to backend");
  }
}

// Tab Navigation
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeTab = (btn.getAttribute("data-tab") as TabName) || "projects";
    renderActiveView();
  });
});

// Delegated Form Submissions inside #app-view
appView.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement;

  if (form.id === "new-project-form") {
    await createProject({
      name: (document.getElementById("proj-name") as HTMLInputElement).value,
      hookSize: (document.getElementById("proj-hook") as HTMLInputElement).value,
      yarnDetails: (document.getElementById("proj-yarn") as HTMLInputElement).value,
      patternUrl: (document.getElementById("proj-url") as HTMLInputElement).value,
      targetRows: parseInt((document.getElementById("proj-target") as HTMLInputElement).value || "0", 10),
      pauseNote: (document.getElementById("proj-note") as HTMLInputElement).value,
    });
    showToast("Project added!");
    await refreshAllData();
  }

  if (form.id === "new-yarn-form") {
    await addYarn({
      brand: (document.getElementById("yarn-brand") as HTMLInputElement).value,
      colorName: (document.getElementById("yarn-color") as HTMLInputElement).value,
      weightCategory: (document.getElementById("yarn-weight") as HTMLSelectElement).value,
      dyeLot: (document.getElementById("yarn-lot") as HTMLInputElement).value,
      skeinsOwned: parseInt((document.getElementById("yarn-skeins") as HTMLInputElement).value || "1", 10),
      yardsPerSkein: parseInt((document.getElementById("yarn-yards") as HTMLInputElement).value || "0", 10),
    });
    showToast("Added to yarn stash!");
    await refreshAllData();
  }
});

// Delegated Button Clicks inside #app-view
appView.addEventListener("click", async (e) => {
  const target = e.target as HTMLElement;
  const id = target.getAttribute("data-id");
  const action = target.getAttribute("data-action");
  if (!id) return;

  // Delete Project
  if (target.classList.contains("del-proj-btn")) {
    if (!confirm("Delete this project?")) return;
    await deleteProject(id);
    await refreshAllData();
    return;
  }

  // Save Pause Note
  if (target.classList.contains("save-note-btn")) {
    const proj = projects.find((p) => p.id === id);
    const input = document.querySelector(`.note-input[data-id="${id}"]`) as HTMLInputElement;
    if (!proj || !input) return;
    await updateProjectCounters(id, {
      currentRow: proj.currentRow,
      repeatCount: proj.repeatCount,
      pauseNote: input.value,
      status: proj.status,
    });
    showToast("Pause note saved!");
    await refreshAllData();
    return;
  }

  // Row & Repeat Counter Taps
  if (action) {
    const proj = projects.find((p) => p.id === id);
    if (!proj) return;

    hapticTap();
    if (action === "row-plus") proj.currentRow += 1;
    if (action === "row-minus") proj.currentRow = Math.max(0, proj.currentRow - 1);
    if (action === "rep-plus") proj.repeatCount += 1;
    if (action === "rep-reset") proj.repeatCount = 0;

    renderActiveView();
    await updateProjectCounters(id, {
      currentRow: proj.currentRow,
      repeatCount: proj.repeatCount,
      pauseNote: proj.pauseNote,
      status: proj.status,
    });
    return;
  }

  // Yarn Skein Adjustments
  if (target.classList.contains("yarn-adj")) {
    const delta = parseInt(target.getAttribute("data-delta") || "0", 10);
    hapticTap();
    await adjustSkeins(id, delta);
    await refreshAllData();
    return;
  }

  if (target.classList.contains("yarn-del")) {
    await deleteYarn(id);
    await refreshAllData();
  }
});

refreshAllData();
