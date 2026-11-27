export function renderGuideTab(): string {
  return `
    <div class="card">
      <h3 style="margin-top:0; color: var(--rose-dark);">US ↔ UK Stitch Term Translator</h3>
      <table>
        <thead><tr><th>US Term</th><th>UK Term</th><th>Abbreviation</th></tr></thead>
        <tbody>
          <tr><td>Single Crochet (sc)</td><td>Double Crochet (dc)</td><td>sc → dc</td></tr>
          <tr><td>Half Double Crochet (hdc)</td><td>Half Treble Crochet (htr)</td><td>hdc → htr</td></tr>
          <tr><td>Double Crochet (dc)</td><td>Treble Crochet (tr)</td><td>dc → tr</td></tr>
          <tr><td>Treble Crochet (tr)</td><td>Double Treble (dtr)</td><td>tr → dtr</td></tr>
          <tr><td>Slip Stitch (sl st)</td><td>Slip Stitch (ss)</td><td>sl st → ss</td></tr>
        </tbody>
      </table>
    </div>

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

