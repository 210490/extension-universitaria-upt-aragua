import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dir = path.join(root, "public", "images");
const gal = path.join(dir, "galeria");
fs.mkdirSync(gal, { recursive: true });

/* ----------------------------- utilidades ----------------------------- */
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTES = {
  cultura: ["#0A2540", "#1D4ED8", "#6D8FD6", "#DCE7F5"],
  deportes: ["#0A2540", "#1D4ED8", "#2F5F9E", "#BACEEB"],
  comunidad: ["#0A2540", "#155E75", "#1D4ED8", "#DCE7F5"],
  eventos: ["#0A2540", "#1D4ED8", "#8DACD9", "#EEF3FA"],
};

function grad(id, from, to, angle = 135) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${angle} .5 .5)">
    <stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/>
  </linearGradient>`;
}

function nodes(rand, count, color, opacity = 0.5, size = 3.4) {
  const pts = Array.from({ length: count }, () => [
    Math.round(rand() * 1200),
    Math.round(rand() * 900),
  ]);
  let out = "";
  pts.forEach(([x, y], i) => {
    out += `<circle cx="${x}" cy="${y}" r="${(size * (0.6 + rand())).toFixed(1)}" fill="${color}" opacity="${opacity}"/>`;
    for (let j = i + 1; j < pts.length; j += 1) {
      const [x2, y2] = pts[j];
      const dist = Math.hypot(x2 - x, y2 - y);
      if (dist < 260) {
        out += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="0.8" opacity="${(0.16 * (1 - dist / 260)).toFixed(3)}"/>`;
      }
    }
  });
  return out;
}

function galleryArt(category, index) {
  const palette = PALETTES[category];
  const rand = mulberry32(1200 + index * 37);
  const dark = palette[0];
  const blue = palette[1];
  const soft = palette[2];
  const pale = palette[3];

  let shapes = "";
  if (category === "cultura") {
    for (let i = 0; i < 7; i += 1) {
      const r = 90 + i * 58;
      shapes += `<circle cx="${740 + rand() * 80}" cy="${430 + rand() * 60}" r="${r}" fill="none" stroke="${i % 2 ? blue : soft}" stroke-width="${i % 2 ? 2 : 1}" opacity="${0.5 - i * 0.045}"/>`;
    }
    for (let i = 0; i < 26; i += 1) {
      const x = 120 + i * 38;
      const h = 40 + rand() * 190;
      shapes += `<rect x="${x}" y="${560 - h / 2}" width="8" height="${h}" rx="4" fill="${blue}" opacity="${(0.14 + rand() * 0.5).toFixed(2)}"/>`;
    }
  } else if (category === "deportes") {
    for (let i = 0; i < 9; i += 1) {
      shapes += `<path d="M ${-100 + i * 160} 900 Q ${300 + i * 40} ${260 + rand() * 180} ${1300 - i * 30} ${-60 + rand() * 120}" fill="none" stroke="${i % 3 === 0 ? pale : blue}" stroke-width="${i % 3 === 0 ? 1 : 2.2}" opacity="${0.28 + rand() * 0.3}"/>`;
    }
    shapes += `<circle cx="880" cy="300" r="120" fill="none" stroke="${blue}" stroke-width="14" opacity="0.3"/>`;
    shapes += `<circle cx="880" cy="300" r="58" fill="none" stroke="${dark}" stroke-width="3" opacity="0.35"/>`;
  } else if (category === "comunidad") {
    shapes += nodes(rand, 22, blue, 0.55, 4);
    for (let i = 0; i < 5; i += 1) {
      const x = 170 + i * 190;
      const h = 120 + rand() * 150;
      shapes += `<rect x="${x}" y="${760 - h}" width="112" height="${h}" rx="10" fill="${dark}" opacity="0.07"/>`;
      shapes += `<rect x="${x}" y="${760 - h}" width="112" height="8" fill="${blue}" opacity="0.35"/>`;
      for (let w = 0; w < 3; w += 1) {
        shapes += `<rect x="${x + 18 + w * 28}" y="${760 - h + 26}" width="14" height="14" rx="3" fill="${blue}" opacity="0.22"/>`;
      }
    }
  } else {
    for (let i = 0; i < 5; i += 1) {
      shapes += `<polygon points="${240 + i * 40},0 ${520 + i * 110},0 ${760 + i * 60},900 ${430 + i * 90},900" fill="${i % 2 ? blue : pale}" opacity="${0.06 + i * 0.02}"/>`;
    }
    shapes += `<path d="M 0 640 Q 600 520 1200 680 L 1200 900 L 0 900 Z" fill="${dark}" opacity="0.06"/>`;
    shapes += `<circle cx="600" cy="330" r="240" fill="none" stroke="${blue}" stroke-width="1.4" opacity="0.28"/>`;
    shapes += `<circle cx="600" cy="330" r="170" fill="none" stroke="${soft}" stroke-width="1" opacity="0.3" stroke-dasharray="8 12"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900" role="img">
  <defs>
    ${grad("bg", "#FFFFFF", pale, 160)}
    ${grad("band", blue, dark, 120)}
    <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M56 0H0V56" fill="none" stroke="${dark}" stroke-width="0.7" opacity="0.07"/>
    </pattern>
    <radialGradient id="glow" cx="76%" cy="24%" r="60%">
      <stop offset="0%" stop-color="${blue}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${blue}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#bg)"/>
  <rect width="1200" height="900" fill="url(#grid)"/>
  <rect width="1200" height="900" fill="url(#glow)"/>
  <g>${shapes}</g>
  <path d="M0 812 L1200 742 L1200 900 L0 900 Z" fill="url(#band)" opacity="0.94"/>
  <g opacity="0.85" transform="translate(58 838)">
    <circle cx="12" cy="12" r="11" fill="none" stroke="#FFFFFF" stroke-width="1.2"/>
    <circle cx="12" cy="12" r="4.5" fill="#FFFFFF"/>
    <text x="34" y="10" font-family="Arial, Helvetica, sans-serif" font-size="11" letter-spacing="2" fill="#FFFFFF" opacity="0.9">UPT ARAGUA FBF</text>
    <text x="34" y="25" font-family="Arial, Helvetica, sans-serif" font-size="8" letter-spacing="1.4" fill="#FFFFFF" opacity="0.6">EXTENSIÓN UNIVERSITARIA</text>
  </g>
  <text x="1140" y="862" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="9" letter-spacing="2" fill="#FFFFFF" opacity="0.5">VINCULACIÓN SOCIAL</text>
</svg>`;
}

const files = {
  "cultura-1.svg": galleryArt("cultura", 1),
  "cultura-2.svg": galleryArt("cultura", 2),
  "deportes-1.svg": galleryArt("deportes", 3),
  "deportes-2.svg": galleryArt("deportes", 4),
  "comunidad-1.svg": galleryArt("comunidad", 5),
  "comunidad-2.svg": galleryArt("comunidad", 6),
  "eventos-1.svg": galleryArt("eventos", 7),
  "eventos-2.svg": galleryArt("eventos", 8),
};

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(gal, name), content, "utf8");
}

/* ------------------------------ emblema ------------------------------ */
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="UPT Aragua Federico Brito Figueroa">
  <defs>
    <linearGradient id="l" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0A2540"/><stop offset="62%" stop-color="#123B66"/><stop offset="100%" stop-color="#1D4ED8"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#l)"/>
  <path d="M14 42V23l9 11 9-11v19" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M35 42V23h9.5a6 6 0 0 1 0 12H35" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>
  <circle cx="47" cy="20" r="3.4" fill="#FFFFFF" opacity="0.9"/>
  <circle cx="14" cy="17" r="2.1" fill="#93C5FD"/>
  <circle cx="36.5" cy="47" r="2.1" fill="#93C5FD"/>
</svg>`;

fs.writeFileSync(path.join(dir, "logo-upt.svg"), logo, "utf8");
fs.writeFileSync(path.join(root, "src", "app", "icon.svg"), logo, "utf8");

/* ------------------------- comprobante de demo ------------------------ */
const comprobante = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 960" width="720" height="960" role="img">
  <rect width="720" height="960" fill="#F4F6F9"/>
  <rect x="60" y="50" width="600" height="860" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
  <rect x="60" y="50" width="600" height="120" rx="18" fill="#0A2540"/>
  <rect x="60" y="150" width="600" height="20" fill="#0A2540"/>
  <circle cx="112" cy="112" r="24" fill="none" stroke="#FFFFFF" stroke-width="2"/>
  <text x="112" y="119" text-anchor="middle" font-family="Arial" font-size="14" font-weight="bold" fill="#FFFFFF">UPT</text>
  <text x="150" y="102" font-family="Arial" font-size="15" font-weight="bold" fill="#FFFFFF">UPT ARAGUA FBF</text>
  <text x="150" y="124" font-family="Arial" font-size="11" fill="#BAD4FF">BANCO DE VENEZUELA · DEMO</text>
  <text x="96" y="222" font-family="Arial" font-size="18" font-weight="bold" fill="#0A2540">COMPROBANTE DE PAGO</text>
  <text x="96" y="246" font-family="Arial" font-size="12" fill="#64748B">Documento de demostración · no posee validez bancaria</text>
  <line x1="96" y1="270" x2="624" y2="270" stroke="#E2E8F0"/>
  ${[
    ["Referencia", "0012345678"],
    ["Fecha", "12/10/2026"],
    ["Concepto", "Curso de Extensión"],
    ["Monto", "Bs. 450,00"],
    ["Titular", "Andrea Sofía González"],
    ["Cédula", "V-28.765.432"],
  ]
    .map(
      ([label, value], index) => `<text x="96" y="${312 + index * 52}" font-family="Arial" font-size="11" letter-spacing="1" fill="#64748B">${label.toUpperCase()}</text>
      <text x="96" y="${334 + index * 52}" font-family="Arial" font-size="16" font-weight="bold" fill="#0A2540">${value}</text>`,
    )
    .join("")}
  <rect x="96" y="650" width="528" height="120" rx="12" fill="#F4F6F9" stroke="#E2E8F0"/>
  <text x="120" y="686" font-family="Arial" font-size="11" letter-spacing="1" fill="#64748B">ESTADO DE VALIDACIÓN</text>
  <text x="120" y="722" font-family="Arial" font-size="20" font-weight="bold" fill="#B45309">EN REVISIÓN POR LA COORDINACIÓN</text>
  <text x="120" y="748" font-family="Arial" font-size="11" fill="#64748B">Consigne este comprobante o súbalo desde el sistema.</text>
  <line x1="96" y1="810" x2="624" y2="810" stroke="#E2E8F0"/>
  <text x="96" y="838" font-family="Arial" font-size="10" fill="#64748B">Extensión Universitaria y Vinculación Social · UPT Aragua FBF</text>
  <text x="96" y="858" font-family="Arial" font-size="10" fill="#94A3B8">Comprobante generado como material de demostración.</text>
</svg>`;
fs.writeFileSync(path.join(dir, "comprobante-demo.svg"), comprobante, "utf8");

/* --------------------------- portada social --------------------------- */
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A2540"/><stop offset="1" stop-color="#1D4ED8"/></linearGradient>
    <pattern id="g" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="#FFFFFF" stroke-width="0.6" opacity="0.09"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#og)"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1010" cy="120" r="270" fill="#FFFFFF" opacity="0.05"/>
  <circle cx="1010" cy="120" r="180" fill="none" stroke="#93C5FD" stroke-width="1" opacity="0.4"/>
  <circle cx="1010" cy="120" r="120" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.25"/>
  <text x="80" y="185" font-family="Arial" font-size="18" letter-spacing="4" fill="#93C5FD">UPT ARAGUA "FEDERICO BRITO FIGUEROA"</text>
  <text x="80" y="275" font-family="Arial" font-size="52" font-weight="bold" fill="#FFFFFF">Extensión Universitaria</text>
  <text x="80" y="335" font-family="Arial" font-size="52" font-weight="bold" fill="#FFFFFF">y Vinculación Social</text>
  <text x="80" y="400" font-family="Arial" font-size="22" fill="#C7D8F5">Conocimiento que transforma comunidades.</text>
  <rect x="80" y="455" width="250" height="56" rx="12" fill="#FFFFFF"/>
  <text x="205" y="489" text-anchor="middle" font-family="Arial" font-size="17" font-weight="bold" fill="#0A2540">Inscripciones abiertas</text>
</svg>`;
fs.writeFileSync(path.join(dir, "og-extension.svg"), og, "utf8");

fs.writeFileSync(path.join(root, "public", "uploads", ".gitkeep"), "", "utf8");

console.log("Assets generados:", [...Object.keys(files), "logo-upt.svg", "comprobante-demo.svg", "og-extension.svg"].join(", "));
