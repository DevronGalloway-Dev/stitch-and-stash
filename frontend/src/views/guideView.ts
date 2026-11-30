export function renderGuideTab(): string {
  return `
    <!-- 1. Interactive Gauge & Finished Size Calculator -->
    <div class="card">
      <h3 style="margin-top:0; color: var(--rose-dark);">📏 Gauge &amp; Size Calculator</h3>
      <p style="font-size:0.86rem; color:var(--muted); margin-top:0;">
        Enter your swatch gauge (e.g., 4 sts &times; 3 rows per 1 inch) and target project size to calculate exact starting stitches and total rows.
      </p>

      <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
        <label>
          Swatch Width (inches)
          <input type="number" id="gauge-swatch-in" step="0.5" min="0.5" value="1" />
        </label>
        <label>
          Stitches in Swatch
          <input type="number" id="gauge-sts" step="0.5" min="1" value="4" />
        </label>
        <label>
          Rows in Swatch
          <input type="number" id="gauge-rows" step="0.5" min="1" value="3" />
        </label>
        <label>
          Target Width (inches)
          <input type="number" id="gauge-target-w" step="0.5" min="0" value="6" />
        </label>
        <label style="grid-column: 1 / -1;">
          Target Length / Circumference (inches)
          <input type="number" id="gauge-target-l" step="0.5" min="0" value="78" />
        </label>
      </div>

      <div id="gauge-calc-result" style="margin-top:0.85rem; padding:0.85rem; border-radius:12px; background:var(--bg-soft); border:1.5px solid var(--border-color); text-align:center;">
        <strong>Starting Width:</strong> 24 stitches &nbsp;|&nbsp; <strong>Total Length:</strong> 234 rows
      </div>
    </div>

    <!-- 2. Standard Yarn Weight Gauge Reference Sheet -->
    <div class="card">
      <h3 style="margin-top:0; color: var(--sage);">📐 Standard Crochet Gauge Reference (4&quot; &times; 4&quot; Swatch)</h3>
      <table>
        <thead>
          <tr>
            <th>Yarn Weight</th>
            <th>Hook Range</th>
            <th>Sts / 4&quot; (1&quot;)</th>
            <th>Rows / 4&quot;</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>0 – Lace</strong></td>
            <td>1.5–2.25 mm</td>
            <td>32–42 (8–10.5)</td>
            <td>38–50</td>
          </tr>
          <tr>
            <td><strong>1 – Super Fine</strong></td>
            <td>2.25–3.5 mm</td>
            <td>21–32 (5.2–8)</td>
            <td>26–38</td>
          </tr>
          <tr>
            <td><strong>2 – Fine / Sport</strong></td>
            <td>3.5–4.5 mm</td>
            <td>16–20 (4–5)</td>
            <td>20–26</td>
          </tr>
          <tr>
            <td><strong>3 – Light / DK</strong></td>
            <td>4.5–5.5 mm</td>
            <td>12–17 (3–4.2)</td>
            <td>15–22</td>
          </tr>
          <tr>
            <td><strong>4 – Worsted</strong></td>
            <td>5.5–6.5 mm</td>
            <td>11–14 (2.8–3.5)</td>
            <td>12–17</td>
          </tr>
          <tr>
            <td><strong>5 – Bulky</strong></td>
            <td>6.5–9.0 mm</td>
            <td>8–11 (2–2.8)</td>
            <td>9–13</td>
          </tr>
          <tr>
            <td><strong>6 – Super Bulky</strong></td>
            <td>9.0–15 mm</td>
            <td>5–9 (1.2–2.2)</td>
            <td>6–10</td>
          </tr>
          <tr>
            <td><strong>7 – Jumbo</strong></td>
            <td>15 mm+</td>
            <td>&le; 5 (&le; 1.2)</td>
            <td>&le; 6</td>
          </tr>
        </tbody>
      </table>
      <p style="font-size:0.8rem; color:var(--muted); margin:0.65rem 0 0;">
        💡 <strong>Tension Tip:</strong> Too many stitches per inch? Go <strong>up</strong> a hook size. Too few stitches per inch? Go <strong>down</strong> a hook size.
      </p>
    </div>

    <!-- 3. US <-> UK Stitch Term Translator -->
    <div class="card">
      <h3 style="margin-top:0; color: var(--rose-dark);">US &harr; UK Stitch Term Translator</h3>
      <table>
        <thead><tr><th>US Term</th><th>UK Term</th><th>Abbreviation</th></tr></thead>
        <tbody>
          <tr><td>Single Crochet (sc)</td><td>Double Crochet (dc)</td><td>sc &rarr; dc</td></tr>
          <tr><td>Half Double Crochet (hdc)</td><td>Half Treble Crochet (htr)</td><td>hdc &rarr; htr</td></tr>
          <tr><td>Double Crochet (dc)</td><td>Treble Crochet (tr)</td><td>dc &rarr; tr</td></tr>
          <tr><td>Treble Crochet (tr)</td><td>Double Treble (dtr)</td><td>tr &rarr; dtr</td></tr>
          <tr><td>Slip Stitch (sl st)</td><td>Slip Stitch (ss)</td><td>sl st &rarr; ss</td></tr>
        </tbody>
      </table>
    </div>

    <!-- 4. Quick Hook Size Reference -->
    <div class="card">
      <h3 style="margin-top:0; color: var(--sage);">Quick Hook Size Reference</h3>
      <table>
        <thead><tr><th>Metric (mm)</th><th>US Letter / Number</th><th>Common Yarn Weight</th></tr></thead>
        <tbody>
          <tr><td>3.5 mm</td><td>E-4</td><td>Sport / Baby (2–3)</td></tr>
          <tr><td>4.0 mm</td><td>G-6</td><td>DK / Light Worsted (3–4)</td></tr>
          <tr><td>5.0 mm</td><td>H-8</td><td>Worsted / Aran (4)</td></tr>
          <tr><td>5.5 mm</td><td>I-9</td><td>Worsted / Heavy Aran (4)</td></tr>
          <tr><td>6.5 mm</td><td>K-10.5</td><td>Bulky (5)</td></tr>
          <tr><td>8.0 mm</td><td>L-11</td><td>Super Bulky (6)</td></tr>
          <tr><td>10.0 mm</td><td>N-15</td><td>Blanket / Jumbo (6–7)</td></tr>
        </tbody>
      </table>
    </div>
  `;
}

