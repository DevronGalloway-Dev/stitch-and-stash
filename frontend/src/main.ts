import "./styles/theme.css";
import { fetchProjects, fetchYarn } from "./api/crochetApi";
import type { CrochetProject, YarnSkein } from "./types/crochet";
import {
  downloadStashBackup,
  isProUnlocked,
  restoreStashBackup,
  toggleScreenWakeLock,
  unlockProWithCode,
} from "./utils/appFeatures";
import {
  bindGuideEvents,
  bindProjectsEvents,
  bindYarnEvents,
} from "./utils/viewEvents";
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
    bindProjectsEvents(
      projectsEl,
      () => projectsState,
      (next) => {
        projectsState = next;
      },
      openProModal,
      renderActiveView
    );
  } else if (activeTab === "yarn" && yarnEl) {
    yarnEl.innerHTML = renderYarnTab(yarnState);
    bindYarnEvents(
      yarnEl,
      () => yarnState,
      (next) => {
        yarnState = next;
      },
      openProModal,
      renderActiveView
    );
  } else if (activeTab === "guide" && guideEl) {
    guideEl.innerHTML = renderGuideTab();
    bindGuideEvents(guideEl);
  }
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
    const file = importInput.files?.item(0);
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

