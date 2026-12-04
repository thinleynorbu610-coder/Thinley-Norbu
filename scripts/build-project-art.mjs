/**
 * Generates the abstract SAMPLE cover images used by the placeholder projects in src/data/projects.ts.
 *   npm run build:project-art
 * They contain no text and make no claim about real work — replace them with screenshots of your own projects
 * (put the files in public/images/projects/ and point `image` at them).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'projects');
mkdirSync(out, { recursive: true });

const W = 1200;
const H = 900;
const INK = '#0e0e10';
const PAPER = '#f5f3ee';
const ACCENT = '#e8641e';

const svg = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;

/** tiny deterministic PRNG so the files are reproducible */
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/* 01 — kanban-like columns of rounded cards */
function boardArt() {
  const r = rng(11);
  let body = `<rect width="${W}" height="${H}" fill="${INK}"/>`;
  body += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#glow)"/>`;
  const cols = 4;
  const colW = 236;
  const gap = 28;
  const x0 = (W - (cols * colW + (cols - 1) * gap)) / 2;
  for (let c = 0; c < cols; c++) {
    const x = x0 + c * (colW + gap);
    body += `<rect x="${x}" y="120" width="${colW}" height="660" rx="26" fill="#ffffff" fill-opacity="0.045" stroke="#ffffff" stroke-opacity="0.1"/>`;
    body += `<rect x="${x + 24}" y="148" width="${60 + r() * 60}" height="12" rx="6" fill="#ffffff" fill-opacity="0.35"/>`;
    let y = 190;
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const h = 90 + Math.floor(r() * 90);
      const hot = (c + i) % 5 === 0;
      body += `<rect x="${x + 16}" y="${y}" width="${colW - 32}" height="${h}" rx="18" fill="${hot ? ACCENT : PAPER}" fill-opacity="${hot ? 1 : 0.92}"/>`;
      body += `<rect x="${x + 36}" y="${y + 22}" width="${(colW - 72) * (0.5 + r() * 0.45)}" height="10" rx="5" fill="${INK}" fill-opacity="${hot ? 0.55 : 0.8}"/>`;
      body += `<rect x="${x + 36}" y="${y + 44}" width="${(colW - 72) * (0.3 + r() * 0.4)}" height="8" rx="4" fill="${INK}" fill-opacity="0.25"/>`;
      body += `<circle cx="${x + colW - 44}" cy="${y + h - 26}" r="10" fill="${INK}" fill-opacity="${hot ? 0.45 : 0.18}"/>`;
      y += h + 16;
    }
  }
  const defs = `<radialGradient id="glow" cx="75%" cy="12%" r="70%"><stop offset="0" stop-color="${ACCENT}" stop-opacity="0.45"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient>`;
  return svg(body, defs);
}

/* 02 — a service graph: nodes joined by lines, one highlighted path */
function graphArt() {
  const r = rng(29);
  let body = `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
  for (let x = 0; x <= W; x += 60) body += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${INK}" stroke-opacity="0.06"/>`;
  for (let y = 0; y <= H; y += 60) body += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${INK}" stroke-opacity="0.06"/>`;
  const nodes = [
    [180, 450, 54], [420, 250, 40], [430, 650, 44], [690, 450, 70], [900, 260, 38], [930, 640, 46], [1060, 450, 32],
  ];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];
  const hot = new Set(['0-1', '1-3', '3-5']);
  for (const [a, b] of edges) {
    const [x1, y1] = nodes[a];
    const [x2, y2] = nodes[b];
    const on = hot.has(`${a}-${b}`);
    body += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? ACCENT : INK}" stroke-width="${on ? 6 : 2}" stroke-opacity="${on ? 1 : 0.28}" stroke-linecap="round"${on ? '' : ' stroke-dasharray="2 12"'}/>`;
  }
  nodes.forEach(([x, y, rad], i) => {
    const big = i === 3;
    body += `<circle cx="${x}" cy="${y}" r="${rad + 22}" fill="${big ? ACCENT : INK}" fill-opacity="0.08"/>`;
    body += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${big ? ACCENT : INK}"/>`;
    body += `<circle cx="${x}" cy="${y}" r="${rad * 0.38}" fill="${PAPER}"/>`;
  });
  for (let i = 0; i < 14; i++) body += `<circle cx="${60 + r() * 1080}" cy="${60 + r() * 780}" r="${2 + r() * 3}" fill="${INK}" fill-opacity="0.2"/>`;
  return svg(body);
}

/* 03 — overlapping geometric forms, a "design study" */
function studyArt() {
  let body = `<rect width="${W}" height="${H}" fill="#1b1b20"/>`;
  body += `<circle cx="470" cy="440" r="300" fill="${ACCENT}"/>`;
  body += `<circle cx="760" cy="440" r="300" fill="${PAPER}" style="mix-blend-mode:multiply"/>`;
  body += `<rect x="150" y="620" width="900" height="14" rx="7" fill="${PAPER}" fill-opacity="0.9"/>`;
  body += `<rect x="150" y="662" width="560" height="14" rx="7" fill="${PAPER}" fill-opacity="0.45"/>`;
  body += `<rect x="150" y="704" width="320" height="14" rx="7" fill="${PAPER}" fill-opacity="0.25"/>`;
  body += `<path d="M150 190 Q 300 70 450 190 T 750 190" fill="none" stroke="${PAPER}" stroke-opacity="0.5" stroke-width="3"/>`;
  body += `<g fill="none" stroke="${PAPER}" stroke-opacity="0.18">`;
  for (let i = 0; i < 9; i++) body += `<circle cx="900" cy="170" r="${30 + i * 22}"/>`;
  body += `</g>`;
  body += `<circle cx="900" cy="170" r="14" fill="${ACCENT}"/>`;
  return svg(body);
}

writeFileSync(join(out, 'sample-01.svg'), boardArt());
writeFileSync(join(out, 'sample-02.svg'), graphArt());
writeFileSync(join(out, 'sample-03.svg'), studyArt());
console.log('wrote 3 sample covers →', out);
