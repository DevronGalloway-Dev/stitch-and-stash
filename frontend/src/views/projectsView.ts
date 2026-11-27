import type { CrochetProject } from "../types/crochet";

export function renderProjectsTab(projects: CrochetProject[]): string {
  const cardsHtml =
    projects.length === 0
      ? `<div class="card" style="text-align:center; color: var(--muted);">No projects yet! Tap "+ Start a New Crochet Project" above to begin counting rows.</div>`
      : projects
          .map((p) => {
            const pct = p.targetRows > 0 ? Math.min(100, Math.round((p.currentRow / p.targetRows) * 100)) : 0;
            return `
            <div class="card">
              <div class="project-header">
                <div>
                  <h3 style="margin:0; font-size:1.2rem;">${p.name}</h3>
                  <div style="margin-top:0.35rem; display:flex; flex-wrap:wrap; gap:0.4rem;">
                    ${p.hookSize ? `<span class="pill">Hook: ${p.hookSize}</span>` : ""}
                    ${p.yarnDetails ? `<span class="pill pill-rose">${p.yarnDetails}</span>` : ""}
                    ${p.patternUrl ? `<a href="${p.patternUrl}" target="_blank" class="pill" style="text-decoration:none;">Open Pattern ↗</a>` : ""}
                  </div>
                </div>
                <button class="del-proj-btn" data-id="${p.id}" style="background:transparent; border:none; color:var(--muted); cursor:pointer; font-size:1.1rem;">✕</button>
              </div>

              <div class="counter-zone">
                <div class="big-tap-box">
                  <div class="count-label">Current Row ${p.targetRows > 0 ? `/ ${p.targetRows}` : ""}</div>
                  <div class="count-num">${p.currentRow}</div>
                  <div class="tap-controls">
                    <button class="tap-minus" data-action="row-minus" data-id="${p.id}">-1</button>
                    <button class="tap-plus" data-action="row-plus" data-id="${p.id}">+1 Row</button>
                  </div>
                </div>

                <div class="repeat-tap-box">
                  <div class="count-label">Stitch Repeat</div>
                  <div class="count-num">${p.repeatCount}</div>
                  <div class="tap-controls">
                    <button class="tap-minus" data-action="rep-reset" data-id="${p.id}">↺</button>
                    <button class="tap-plus tap-plus-sage" data-action="rep-plus" data-id="${p.id}">+1</button>
                  </div>
                </div>
              </div>

              ${
                p.targetRows > 0
                  ? `
                <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:var(--muted);">
                  <span>Progress</span><span>${pct}% complete</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
              `
                  : ""
              }

              <div class="note-bar">
                <input type="text" class="note-input" data-id="${p.id}" value="${(p.pauseNote || "").replace(/"/g, "&quot;")}" placeholder="Where I left off note..." />
                <button class="save-note-btn btn-primary" data-id="${p.id}" style="padding:0.6rem 0.9rem; font-size:0.85rem;">Save</button>
              </div>
            </div>
          `;
          })
          .join("");

  return `
    <details class="card">
      <summary style="font-weight:700; color: var(--rose-dark); cursor:pointer;">+ Start a New Crochet Project</summary>
      <form id="new-project-form" class="form-grid" style="margin-top: 1rem;">
        <input class="full" type="text" id="proj-name" placeholder="Project Name (e.g., Cozy Granny Square Blanket)" required />
        <input type="text" id="proj-hook" placeholder="Hook Size (e.g., 5.0mm / H-8)" />
        <input type="number" id="proj-target" min="0" placeholder="Target Rows (optional)" />
        <input class="full" type="text" id="proj-yarn" placeholder="Yarn & Colorway (e.g., Bernat Blanket - Sage)" />
        <input class="full" type="url" id="proj-url" placeholder="Pattern Link (optional)" />
        <input class="full" type="text" id="proj-note" placeholder="Starting Note (e.g., Chained 120, starting Row 1)" />
        <button type="submit" class="btn-primary full">Save Project</button>
      </form>
    </details>
    <div id="projects-list">${cardsHtml}</div>
  `;
}

