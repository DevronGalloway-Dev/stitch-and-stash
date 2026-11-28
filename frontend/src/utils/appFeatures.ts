const PROJECTS_KEY = "stitch_stash_projects_v1";
const YARN_KEY = "stitch_stash_yarn_v1";
const PRO_KEY = "stitch_stash_pro_unlocked_v1";

export const FREE_PROJECT_LIMIT = 2;
export const FREE_YARN_LIMIT = 5;

// 1. Pro Unlock State (Ready for Gumroad / Stripe key)
export function isProUnlocked(): boolean {
  return localStorage.getItem(PRO_KEY) === "true";
}

export function unlockProWithCode(code: string): boolean {
  const clean = code.trim().toUpperCase();
  // Accepts any valid-looking license key (e.g. STITCH-PRO-2026 or 12+ char Gumroad/Stripe key)
  if (clean === "STITCH-PRO" || clean.length >= 10) {
    localStorage.setItem(PRO_KEY, "true");
    return true;
  }
  return false;
}

// 2. Keep Screen Awake (Screen Wake Lock API)
let wakeLockSentinel: WakeLockSentinel | null = null;

export async function toggleScreenWakeLock(): Promise<boolean> {
  if (!("wakeLock" in navigator)) {
    throw new Error("Screen Wake Lock is not supported on this browser.");
  }

  if (wakeLockSentinel !== null) {
    await wakeLockSentinel.release();
    wakeLockSentinel = null;
    return false;
  }

  wakeLockSentinel = await navigator.wakeLock.request("screen");
  wakeLockSentinel.addEventListener("release", () => {
    wakeLockSentinel = null;
  });
  return true;
}

// 3. Export & Import JSON Backup
export function downloadStashBackup(): void {
  const backup = {
    app: "Stitch & Stash",
    exportedAt: new Date().toISOString(),
    projects: JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]"),
    yarn: JSON.parse(localStorage.getItem(YARN_KEY) || "[]"),
    isPro: isProUnlocked(),
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `stitch-and-stash-backup-${dateTag}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function restoreStashBackup(file: File): Promise<void> {
  const text = await file.text();
  const parsed = JSON.parse(text);

  if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.yarn)) {
    throw new Error("Invalid Stitch & Stash backup file.");
  }

  localStorage.setItem(PROJECTS_KEY, JSON.stringify(parsed.projects));
  localStorage.setItem(YARN_KEY, JSON.stringify(parsed.yarn));
  if (parsed.isPro) {
    localStorage.setItem(PRO_KEY, "true");
  }
}

