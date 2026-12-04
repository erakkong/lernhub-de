import JSZip from "jszip";
import { StudyMaterial } from "@/types";

/**
 * Escapes characters for a PDF literal string using WinAnsiEncoding (Latin-1 bytes).
 */
function encodePdfWinAnsi(text: string): number[] {
  const normalized = text
    .replace(/[„“”]/g, '"')
    .replace(/[‚‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/•/g, "*")
    .replace(/→/g, "->")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/≠/g, "!=")
    .replace(/·/g, "*")
    .replace(/∩/g, "n")
    .replace(/∪/g, "u")
    .replace(/∈/g, "in");

  const bytes: number[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if (code === 40 || code === 41 || code === 92) {
      // Escape (, ), \
      bytes.push(92, code);
    } else if (code >= 32 && code <= 126) {
      bytes.push(code);
    } else if (code >= 160 && code <= 255) {
      // ISO-8859-1 / WinAnsi overlaps for äöüÄÖÜß°§ etc.
      bytes.push(code);
    } else if (code === 8364) {
      // Euro sign in WinAnsi is 128
      bytes.push(128);
    } else {
      bytes.push(63); // '?'
    }
  }
  return bytes;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function stringToAsciiBytes(str: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    out.push(str.charCodeAt(i) & 0xff);
  }
  return out;
}

/**
 * Generates a real, standards-compliant multi-page PDF-1.4 document with German umlauts.
 */
export function generateValidPdfBlob(material: StudyMaterial): Blob {
  const pagesContentBytes: number[][] = [];
  let streamOps: number[] = [];
  let y = 780;

  const pushStr = (s: string) => {
    streamOps.push(...stringToAsciiBytes(s));
  };

  const startNewPage = (isFirst: boolean) => {
    if (!isFirst) {
      pagesContentBytes.push(streamOps);
      streamOps = [];
    }
    y = 785;
    // Top violet accent bar
    pushStr("0.545 0.361 0.965 rg\n0 822 595 20 re f\n");
    // Header brand text
    pushStr("BT /F2 9 Tf 0.45 0.48 0.56 rg 50 806 Td (");
    streamOps.push(
      ...encodePdfWinAnsi(
        `LernHub DE  |  ${material.fach}  |  ${material.bundesland}  |  ${material.klassenstufe}`
      )
    );
    pushStr(") Tj ET\n");
    // Divider line
    pushStr("0.85 0.87 0.92 RG 1 w 50 798 m 545 798 l S\n");
    y = 770;
  };

  const addLine = (
    text: string,
    font: "F1" | "F2",
    size: number,
    colorRgb: string,
    x = 50,
    lineHeight = size + 5
  ) => {
    if (y < 68) {
      startNewPage(false);
    }
    pushStr(`BT /${font} ${size} Tf ${colorRgb} rg ${x} ${y} Td (`);
    streamOps.push(...encodePdfWinAnsi(text));
    pushStr(") Tj ET\n");
    y -= lineHeight;
  };

  startNewPage(true);

  // Title
  const titleLines = wrapText(material.title, 62);
  for (const tl of titleLines) {
    addLine(tl, "F2", 16, "0.08 0.10 0.16", 50, 22);
  }
  y -= 4;

  // Meta line
  addLine(
    `Autor: ${material.authorName} (${material.authorSchoolInfo})  |  Schulform: ${material.schulform}  |  Niveau: ${material.niveau}`,
    "F1",
    9.5,
    "0.38 0.42 0.52",
    50,
    16
  );
  y -= 6;

  // Description
  const descLines = wrapText(material.description, 88);
  for (const dl of descLines) {
    addLine(dl, "F1", 10.5, "0.20 0.24 0.32", 50, 15);
  }
  y -= 12;

  // Sections
  const sections =
    material.pdfSections && material.pdfSections.length > 0
      ? material.pdfSections
      : [
          {
            heading: "Zusammenfassung & Kerninhalte",
            bullets: [
              material.description,
              `Fachbereich: ${material.fach} (${material.niveau})`,
              `Tags: ${material.tags.join(", ")}`,
            ],
          },
        ];

  for (const section of sections) {
    if (y < 110) startNewPage(false);
    y -= 4;
    addLine(section.heading, "F2", 12.5, "0.42 0.22 0.85", 50, 19);
    for (const bullet of section.bullets) {
      const wrapped = wrapText(bullet, 84);
      wrapped.forEach((line, idx) => {
        const prefix = idx === 0 ? "*  " : "   ";
        addLine(`${prefix}${line}`, "F1", 10.5, "0.14 0.17 0.24", 58, 15);
      });
      y -= 2;
    }
    y -= 6;
  }

  // Footer note
  if (y < 75) startNewPage(false);
  y = 42;
  pushStr("0.85 0.87 0.92 RG 0.8 w 50 56 m 545 56 l S\n");
  addLine(
    "Erstellt und geteilt auf LernHub DE - Kostenlose Lernmaterialien von Schülern für Schüler.",
    "F1",
    8.5,
    "0.45 0.49 0.58",
    50,
    12
  );

  pagesContentBytes.push(streamOps);

  // Assemble PDF objects with exact byte offsets
  const pdfChunks: number[] = [];
  const offsets: number[] = [0]; // 1-indexed object offsets

  const appendAscii = (s: string) => {
    pdfChunks.push(...stringToAsciiBytes(s));
  };

  appendAscii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

  const startObj = (id: number) => {
    offsets[id] = pdfChunks.length;
    appendAscii(`${id} 0 obj\n`);
  };

  // Object 1: Catalog
  startObj(1);
  appendAscii("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // Object 2: Pages (kids will start at obj 5, each page takes 2 objects: Page + Content)
  const pageCount = pagesContentBytes.length;
  const pageObjIds = pagesContentBytes.map((_, idx) => 5 + idx * 2);
  startObj(2);
  appendAscii(
    `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageCount} >>\nendobj\n`
  );

  // Object 3: Font F1 Helvetica
  startObj(3);
  appendAscii("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n");

  // Object 4: Font F2 Helvetica-Bold
  startObj(4);
  appendAscii("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n");

  // Page & Content objects
  pagesContentBytes.forEach((contentBytes, idx) => {
    const pageObjId = 5 + idx * 2;
    const contentObjId = pageObjId + 1;

    startObj(pageObjId);
    appendAscii(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    startObj(contentObjId);
    appendAscii(`<< /Length ${contentBytes.length} >>\nstream\n`);
    pdfChunks.push(...contentBytes);
    appendAscii("\nendstream\nendobj\n");
  });

  const xrefOffset = pdfChunks.length;
  const totalObjs = 5 + pageCount * 2;
  appendAscii(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
  for (let id = 1; id < totalObjs; id++) {
    const off = String(offsets[id]).padStart(10, "0");
    appendAscii(`${off} 00000 n \n`);
  }

  appendAscii(
    `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob([new Uint8Array(pdfChunks)], { type: "application/pdf" });
}

export function getStudyPosterSvgMarkup(
  preset: "mitose" | "optik" | "syntax" | "custom",
  title: string,
  fach: string
): string {
  if (preset === "mitose") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 840" width="1200" height="840">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f1117"/>
      <stop offset="100%" stop-color="#171b26"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#8b5cf6"/>
      <stop offset="100%" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="840" fill="url(#bg)"/>
  <rect x="36" y="32" width="1128" height="776" rx="22" fill="#181b23" stroke="#2a3040" stroke-width="2"/>
  <rect x="36" y="32" width="1128" height="10" rx="5" fill="url(#accent)"/>
  <text x="72" y="95" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#a78bfa">LERNHUB DE • BIOLOGIE LK SKETCHNOTE</text>
  <text x="72" y="135" font-family="Inter, Arial, sans-serif" font-size="32" font-weight="800" fill="#f8fafc">Mitose vs. Meiose &amp; Proteinbiosynthese</text>
  <text x="72" y="168" font-family="Inter, Arial, sans-serif" font-size="17" fill="#94a3b8">Übersicht für Klausur &amp; Abitur: Phasen, Ploidiegrad und Genetische Vielfalt</text>

  <!-- Mitose Box -->
  <rect x="72" y="205" width="510" height="305" rx="16" fill="#12151d" stroke="#2d3448" stroke-width="2"/>
  <rect x="92" y="225" width="140" height="32" rx="8" fill="#10b981" fill-opacity="0.18"/>
  <text x="112" y="246" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="700" fill="#34d399">MITOSE (2n -> 2n)</text>
  <text x="92" y="286" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">1. Prophase: Kondensation der Chromosomen</text>
  <text x="92" y="320" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">2. Metaphase: Äquatorialebene (maximale Spiralisierung)</text>
  <text x="92" y="354" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">3. Anaphase: Trennung der Schwesterchromatiden</text>
  <text x="92" y="388" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">4. Telophase: 2 genetisch identische Tochterzellen</text>
  <circle cx="155" cy="450" r="28" fill="#10b981" fill-opacity="0.2" stroke="#34d399" stroke-width="2.5"/>
  <text x="142" y="456" font-family="monospace" font-size="15" font-weight="700" fill="#34d399">2n</text>
  <path d="M 200 450 L 265 450" stroke="#64748b" stroke-width="2.5"/>
  <circle cx="310" cy="450" r="24" fill="#10b981" fill-opacity="0.2" stroke="#34d399" stroke-width="2.5"/>
  <text x="299" y="456" font-family="monospace" font-size="14" font-weight="700" fill="#34d399">2n</text>
  <circle cx="375" cy="450" r="24" fill="#10b981" fill-opacity="0.2" stroke="#34d399" stroke-width="2.5"/>
  <text x="364" y="456" font-family="monospace" font-size="14" font-weight="700" fill="#34d399">2n</text>

  <!-- Meiose Box -->
  <rect x="618" y="205" width="510" height="305" rx="16" fill="#12151d" stroke="#2d3448" stroke-width="2"/>
  <rect x="638" y="225" width="160" height="32" rx="8" fill="#8b5cf6" fill-opacity="0.2"/>
  <text x="656" y="246" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="700" fill="#cba6f7">MEIOSE (2n -> 4x 1n)</text>
  <text x="638" y="286" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">Reifeteilung I: Trennung homologer Chromosomen</text>
  <text x="638" y="320" font-family="Inter, Arial, sans-serif" font-size="15" fill="#cbd5e1">• Crossing-Over in Prophase I (intrachromosomal)</text>
  <text x="638" y="354" font-family="Inter, Arial, sans-serif" font-size="15" fill="#cbd5e1">• Zufällige Verteilung in Anaphase I (interchromosomal)</text>
  <text x="638" y="388" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">Reifeteilung II: Trennung der Chromatiden -> 4 Keimzellen</text>
  <circle cx="690" cy="450" r="26" fill="#8b5cf6" fill-opacity="0.2" stroke="#a78bfa" stroke-width="2.5"/>
  <text x="679" y="456" font-family="monospace" font-size="14" font-weight="700" fill="#cba6f7">2n</text>
  <path d="M 730 450 L 790 450" stroke="#64748b" stroke-width="2.5"/>
  <circle cx="835" cy="450" r="19" fill="#8b5cf6" fill-opacity="0.2" stroke="#a78bfa" stroke-width="2"/>
  <text x="826" y="455" font-family="monospace" font-size="13" fill="#cba6f7">1n</text>
  <circle cx="885" cy="450" r="19" fill="#8b5cf6" fill-opacity="0.2" stroke="#a78bfa" stroke-width="2"/>
  <text x="876" y="455" font-family="monospace" font-size="13" fill="#cba6f7">1n</text>
  <circle cx="935" cy="450" r="19" fill="#8b5cf6" fill-opacity="0.2" stroke="#a78bfa" stroke-width="2"/>
  <text x="926" y="455" font-family="monospace" font-size="13" fill="#cba6f7">1n</text>
  <circle cx="985" cy="450" r="19" fill="#8b5cf6" fill-opacity="0.2" stroke="#a78bfa" stroke-width="2"/>
  <text x="976" y="455" font-family="monospace" font-size="13" fill="#cba6f7">1n</text>

  <!-- Proteinbiosynthese Flow -->
  <rect x="72" y="538" width="1056" height="232" rx="16" fill="#12151d" stroke="#2d3448" stroke-width="2"/>
  <text x="96" y="580" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700" fill="#f8fafc">Proteinbiosynthese (Eukaryoten) – Merkschema</text>

  <rect x="96" y="608" width="290" height="130" rx="12" fill="#1b2030" stroke="#3b82f6" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="116" y="640" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#60a5fa">1. Transkription (Zellkern)</text>
  <text x="116" y="668" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">RNA-Polymerase liest 3' -> 5'</text>
  <text x="116" y="692" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">Synthese der Prä-mRNA (5' -> 3')</text>
  <text x="116" y="716" font-family="Inter, Arial, sans-serif" font-size="14" fill="#94a3b8">Basenpaarung: A-U, T-A, G-C</text>

  <path d="M 398 672 L 438 672" stroke="#8b5cf6" stroke-width="3"/>
  <polygon points="438,665 452,672 438,679" fill="#8b5cf6"/>

  <rect x="462" y="608" width="290" height="130" rx="12" fill="#1b2030" stroke="#a855f7" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="482" y="640" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#c084fc">2. Prozessierung (Zellkern)</text>
  <text x="482" y="668" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">• 5'-Cap &amp; 3'-Poly-A-Schwanz</text>
  <text x="482" y="692" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">• Spleißen: Introns raus,</text>
  <text x="482" y="716" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">  Exons bleiben (reife mRNA)</text>

  <path d="M 764 672 L 804 672" stroke="#10b981" stroke-width="3"/>
  <polygon points="804,665 818,672 804,679" fill="#10b981"/>

  <rect x="828" y="608" width="276" height="130" rx="12" fill="#1b2030" stroke="#10b981" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="848" y="640" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#34d399">3. Translation (Ribosom)</text>
  <text x="848" y="668" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">Startcodon: AUG (Methionin)</text>
  <text x="848" y="692" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">tRNA liefert Aminosäuren</text>
  <text x="848" y="716" font-family="Inter, Arial, sans-serif" font-size="14" fill="#cbd5e1">A-Stelle -> P-Stelle -> E-Stelle</text>
</svg>`;
  }

  if (preset === "optik") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 840" width="1200" height="840">
  <rect width="1200" height="840" fill="#0f1117"/>
  <rect x="36" y="32" width="1128" height="776" rx="22" fill="#181b23" stroke="#2a3040" stroke-width="2"/>
  <rect x="36" y="32" width="1128" height="10" rx="5" fill="#38bdf8"/>
  <text x="72" y="95" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#38bdf8">LERNHUB DE • PHYSIK MITTELSTUFE</text>
  <text x="72" y="135" font-family="Inter, Arial, sans-serif" font-size="32" font-weight="800" fill="#f8fafc">Geometrische Optik: Sammellinse &amp; Strahlengänge</text>

  <!-- Optical axis & lens diagram -->
  <rect x="72" y="175" width="1056" height="380" rx="16" fill="#12151d" stroke="#2d3448" stroke-width="2"/>
  <line x1="110" y1="365" x2="1090" y2="365" stroke="#64748b" stroke-width="2" stroke-dasharray="8 6"/>
  <text x="1030" y="352" font-family="Inter, sans-serif" font-size="13" fill="#94a3b8">Optische Achse</text>

  <!-- Convex lens -->
  <path d="M 600 220 Q 635 365 600 510 Q 565 365 600 220 Z" fill="#38bdf8" fill-opacity="0.22" stroke="#38bdf8" stroke-width="3"/>
  <text x="572" y="538" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#38bdf8">Sammellinse</text>

  <!-- Focal points -->
  <circle cx="430" cy="365" r="5" fill="#f59e0b"/>
  <text x="424" y="392" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#fbbf24">F</text>
  <circle cx="770" cy="365" r="5" fill="#f59e0b"/>
  <text x="764" y="392" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#fbbf24">F'</text>

  <!-- Object arrow -->
  <line x1="250" y1="365" x2="250" y2="275" stroke="#34d399" stroke-width="4"/>
  <polygon points="242,282 250,264 258,282" fill="#34d399"/>
  <text x="234" y="392" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#34d399">G (g)</text>

  <!-- Parallelstrahl -->
  <line x1="250" y1="268" x2="600" y2="268" stroke="#f43f5e" stroke-width="2.5"/>
  <line x1="600" y1="268" x2="940" y2="459" stroke="#f43f5e" stroke-width="2.5"/>
  <text x="330" y="255" font-family="Inter, sans-serif" font-size="14" font-weight="600" fill="#fb7185">1. Parallelstrahl -> wird zu Brennpunktstrahl</text>

  <!-- Mittelpunktstrahl -->
  <line x1="250" y1="268" x2="940" y2="459" stroke="#a78bfa" stroke-width="2.5"/>
  <text x="285" y="455" font-family="Inter, sans-serif" font-size="14" font-weight="600" fill="#cba6f7">2. Mittelpunktstrahl (ungebrochen)</text>

  <!-- Image arrow -->
  <line x1="940" y1="365" x2="940" y2="452" stroke="#f59e0b" stroke-width="4"/>
  <polygon points="932,445 940,462 948,445" fill="#f59e0b"/>
  <text x="920" y="352" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#fbbf24">B (b)</text>

  <!-- Formulas & rules -->
  <rect x="72" y="580" width="510" height="190" rx="16" fill="#12151d" stroke="#2d3448" stroke-width="2"/>
  <text x="96" y="618" font-family="Inter, sans-serif" font-size="19" font-weight="700" fill="#f8fafc">Wichtige Formeln</text>
  <text x="96" y="655" font-family="monospace" font-size="18" font-weight="700" fill="#38bdf8">1 / f  =  1 / g  +  1 / b</text>
  <text x="96" y="688" font-family="Inter, sans-serif" font-size="14" fill="#cbd5e1">f = Brennweite, g = Gegenstandsweite, b = Bildweite</text>
  <text x="96" y="728" font-family="monospace" font-size="17" font-weight="700" fill="#a78bfa">Abbildungsmaßstab:  B / G = b / g</text>

  <rect x="618" y="580" width="510" height="190" rx="16" fill="#12151d" stroke="#2d3448" stroke-width="2"/>
  <text x="642" y="618" font-family="Inter, sans-serif" font-size="19" font-weight="700" fill="#f8fafc">3 Konstruktionsstrahlen (Merkregel)</text>
  <text x="642" y="654" font-family="Inter, sans-serif" font-size="15" fill="#cbd5e1">1. Parallelstrahl: parallel zur Achse -> durch F'</text>
  <text x="642" y="686" font-family="Inter, sans-serif" font-size="15" fill="#cbd5e1">2. Mittelpunktstrahl: gerade durch Linsenmitte</text>
  <text x="642" y="718" font-family="Inter, sans-serif" font-size="15" fill="#cbd5e1">3. Brennpunktstrahl: durch F -> parallel zur Achse</text>
  <text x="642" y="748" font-family="Inter, sans-serif" font-size="13" fill="#94a3b8">Für g &gt; 2f: Bild reell, umgekehrt &amp; verkleinert</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 840" width="1200" height="840">
  <rect width="1200" height="840" fill="#0f1117"/>
  <rect x="40" y="40" width="1120" height="760" rx="20" fill="#181b23" stroke="#2a3040" stroke-width="2"/>
  <text x="80" y="120" font-family="Inter, sans-serif" font-size="22" font-weight="700" fill="#a78bfa">LERNHUB DE • ${fach.toUpperCase()}</text>
  <text x="80" y="180" font-family="Inter, sans-serif" font-size="34" font-weight="800" fill="#f8fafc">${title}</text>
</svg>`;
}

export async function generatePosterPngBlob(material: StudyMaterial): Promise<Blob> {
  const svgMarkup = getStudyPosterSvgMarkup(
    material.imageSvgPreset ?? "custom",
    material.title,
    material.fach
  );

  if (typeof window === "undefined" || typeof document === "undefined") {
    return new Blob([svgMarkup], { type: "image/svg+xml" });
  }

  try {
    const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.width = 1200;
    img.height = 840;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = (e) => reject(e);
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      URL.revokeObjectURL(url);
      return svgBlob;
    }
    ctx.drawImage(img, 0, 0, 1200, 840);
    URL.revokeObjectURL(url);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/png")
    );
    return pngBlob ?? svgBlob;
  } catch {
    return new Blob([svgMarkup], { type: "image/svg+xml" });
  }
}

export async function generateAnkiApkgBlob(material: StudyMaterial): Promise<Blob> {
  const zip = new JSZip();
  const cards = material.ankiCards ?? [];

  zip.file(
    "deck_metadata.json",
    JSON.stringify(
      {
        platform: "LernHub DE",
        title: material.title,
        fach: material.fach,
        bundesland: material.bundesland,
        klassenstufe: material.klassenstufe,
        cardCount: cards.length,
        cards,
      },
      null,
      2
    )
  );

  const tsv = cards
    .map((c) => `${c.front.replace(/\t/g, " ")}\t${c.back.replace(/\t/g, " ")}\t${c.deckTag ?? material.fach}`)
    .join("\n");
  zip.file("lernkarten_import.txt", tsv);
  zip.file("media", "{}");

  return zip.generateAsync({ type: "blob" });
}

export async function generateMaterialDownloadBlob(material: StudyMaterial): Promise<Blob> {
  switch (material.fileType) {
    case "pdf":
      return generateValidPdfBlob(material);
    case "md":
      return new Blob([material.markdownContent ?? `# ${material.title}\n\n${material.description}`], {
        type: "text/markdown;charset=utf-8",
      });
    case "png":
    case "jpg":
      if (material.imageDataUrl) {
        const res = await fetch(material.imageDataUrl);
        return res.blob();
      }
      return generatePosterPngBlob(material);
    case "apkg":
      return generateAnkiApkgBlob(material);
    default:
      return new Blob([material.description], { type: "text/plain;charset=utf-8" });
  }
}
