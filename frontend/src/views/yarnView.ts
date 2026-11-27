import type { YarnSkein } from "../types/crochet";

export function renderYarnTab(yarnStash: YarnSkein[]): string {
  const listHtml =
    yarnStash.length === 0
      ? `<p style="color: var(--muted);">Your yarn stash is empty—log your skeins and dye lots above!</p>`
      : yarnStash
          .map(
            (y) => `
          <div class="yarn-item">
            <div>
              <strong>${y.brand} — ${y.colorName}</strong>
              <div style="font-size:0.85rem; color:var(--muted); margin-top:0.2rem;">
                ${y.weightCategory || "Worsted"}
                ${y.dyeLot ? `• Lot #<strong>${y.dyeLot}</strong>` : ""}
                ${y.yardsPerSkein > 0 ? `• ${y.yardsPerSkein * y.skeinsOwned} total yds` : ""}
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:0.4rem;">
              <button class="yarn-adj" data-id="${y.id}" data-delta="-1" style="padding:0.4rem 0.7rem; border-radius:8px; border:1px solid var(--border); background:#fff; cursor:pointer;">-</button>
              <span style="font-weight:700; min-width:3.5rem; text-align:center;">${y.skeinsOwned} skn</span>
              <button class="yarn-adj" data-id="${y.id}" data-delta="1" style="padding:0.4rem 0.7rem; border-radius:8px; border:none; background:var(--sage); color:#fff; cursor:pointer;">+</button>
              <button class="yarn-del" data-id="${y.id}" style="background:transparent; border:none; color:var(--muted); cursor:pointer; margin-left:0.25rem;">✕</button>
            </div>
          </div>
        `
          )
          .join("");

  return `
    <div class="card">
      <h3 style="margin-top:0; color: var(--rose-dark);">Add Yarn to Stash</h3>
      <form id="new-yarn-form" class="form-grid">
        <input type="text" id="yarn-brand" placeholder="Brand (e.g., Lion Brand)" required />
        <input type="text" id="yarn-color" placeholder="Color Name (e.g., Terracotta)" required />
        <select id="yarn-weight">
          <option value="1 - Super Fine">1 - Super Fine / Fingering</option>
          <option value="2 - Fine">2 - Fine / Sport</option>
          <option value="3 - Light">3 - Light / DK</option>
          <option value="4 - Worsted" selected>4 - Medium / Worsted</option>
          <option value="5 - Bulky">5 - Bulky</option>
          <option value="6 - Super Bulky">6 - Super Bulky</option>
        </select>
        <input type="text" id="yarn-lot" placeholder="Dye Lot # (e.g., 402B)" />
        <input type="number" id="yarn-skeins" min="1" value="1" placeholder="Skeins Owned" required />
        <input type="number" id="yarn-yards" min="0" placeholder="Yards per Skein (optional)" />
        <button type="submit" class="btn-primary full">Add to Stash</button>
      </form>
    </div>

    <div class="card">
      <h3 style="margin-top:0; color: var(--sage);">My Yarn Inventory</h3>
      <div id="yarn-list">${listHtml}</div>
    </div>
  `;
}

