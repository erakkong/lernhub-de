import { MaterialComment, StudyMaterial, UserProfile } from "@/types";

export const DEMO_USER: UserProfile = {
  id: "maya-weber-demo",
  name: "Maya Weber",
  email: "maya.weber@gymnasium-bayern.de",
  initials: "MW",
  bundesland: "Bayern",
  schulform: "Gymnasium",
  klassenstufe: "Abitur",
  authProvider: "demo",
  joinedAt: "2026-09-12T10:15:00.000Z",
  bio: "Abitur-Jahrgang 2027 in München • Fokus auf Mathe, Bio LK & Physik. Teile hier meine strukturierte Klausurvorbereitung.",
};

export const INITIAL_MATERIALS: StudyMaterial[] = [
  {
    id: "mat-stochastik-abi-by",
    title: "Stochastik Abitur-Zusammenfassung: Binomialverteilung, Hypothesentests & Baumdiagramme",
    description:
      "Komplette Übersicht aller abiturrelevanten Themen der Stochastik inklusive WTR-Befehlen (binomPdf/binomCdf), zweiseitigen Signifikanztests, Fehler 1./2. Art und bedingter Wahrscheinlichkeit.",
    fach: "Mathematik",
    bundesland: "Bayern",
    schulform: "Gymnasium",
    klassenstufe: "Abitur",
    niveau: "Leistungsfach / LK",
    fileType: "pdf",
    fileName: "Stochastik_Abitur_Zusammenfassung_Bayern.pdf",
    fileSizeBytes: 1480000,
    tags: ["#Abitur2027", "#Stochastik", "#Formelsammlung", "#Hypothesentest"],
    authorId: "maya-weber-demo",
    authorName: "Maya Weber",
    authorInitials: "MW",
    authorSchoolInfo: "Gymnasium • Bayern",
    upvotes: 142,
    downloads: 489,
    createdAt: "2026-12-03T16:40:00.000Z",
    pageCount: 4,
    verifiedOriginal: true,
    pdfSections: [
      {
        heading: "1. Grundlagen & Bedingte Wahrscheinlichkeit",
        bullets: [
          "Vierfeldertafel vs. Baumdiagramm: Immer zuerst alle gegebenen absoluten oder relativen Häufigkeiten sauber eintragen.",
          "Bedingte Wahrscheinlichkeit: P_A(B) = P(A n B) / P(A) für P(A) > 0.",
          "Stochastische Unabhängigkeit prüfen: Zwei Ereignisse A und B sind unabhängig genau dann, wenn P(A n B) = P(A) * P(B).",
          "Satz von Bayes: Hilfreich zum Umkehren der Baumrichtung bei medizinischen Testaufgaben (Sensitivität / Spezifität).",
        ],
      },
      {
        heading: "2. Bernoulli-Kette & Binomialverteilung",
        bullets: [
          "Voraussetzungen: Genau zwei Ausgänge (Treffer/Niete), unabhängige Versuche, konstante Trefferwahrscheinlichkeit p.",
          "Formel von Bernoulli: P(X = k) = (n über k) * p^k * (1 - p)^(n - k).",
          "Erwartungswert: E(X) = mu = n * p  |  Standardabweichung: sigma = sqrt(n * p * (1 - p)).",
          "Sigma-Regeln (nur bei Laplacescher Bedingung sigma > 3): ca. 68,3% im Intervall [mu - sigma; mu + sigma], ca. 95,4% in [mu - 2*sigma; mu + 2*sigma].",
          "Mindestens-Aufgaben ('mindestens 1 Treffer'): Fast immer über Gegenereignis P(X >= 1) = 1 - P(X = 0) lösen!",
        ],
      },
      {
        heading: "3. Einseitiger & Zweiseitiger Hypothesentest",
        bullets: [
          "Schritt 1: Nullhypothese H0 und Gegenhypothese H1 sauber anhand der Fragestellung formulieren (Wer trägt das Risiko für Fehler 1. Art?).",
          "Schritt 2: Testgröße X ~ B(n; p0) und Signifikanzniveau alpha (meist 5% oder 1%) festlegen.",
          "Schritt 3: Kritischen Wert k per kumulierter Binomialverteilung (binomCdf) suchen, sodass P(X in K | H0) <= alpha.",
          "Fehler 1. Art (alpha-Fehler): H0 ist wahr, wird aber fälschlich abgelehnt. Fehler 2. Art (beta-Fehler): H0 ist falsch, wird aber beibehalten.",
        ],
      },
      {
        heading: "4. Typische Abitur-Fallen vermeiden",
        bullets: [
          "Bei 'höchstens k' gilt P(X <= k), bei 'weniger als k' gilt P(X <= k - 1)!",
          "Bei 'mindestens k' im GTR/WTR: P(X >= k) = 1 - P(X <= k - 1) eingeben (nicht k abziehen!).",
          "Kontextbezogene Antwortsätze mit Prozentangaben und Einheit nicht vergessen.",
        ],
      },
    ],
  },
  {
    id: "mat-sandmann-deutsch-bw",
    title: "E.T.A. Hoffmann: „Der Sandmann“ – Motivanalyse, Erzähltechnik & Figurenkonstellation",
    description:
      "Ausführliche Analyse für die Oberstufe in Baden-Württemberg: Das Unheimliche bei Freud, Augen- und Feuermotiv, Perspektivwechsel durch Briefroman vs. auktorialem Erzähler sowie Vergleich Nathanael – Clara – Olimpia.",
    fach: "Deutsch",
    bundesland: "Baden-Württemberg",
    schulform: "Gymnasium",
    klassenstufe: "13. Klasse (J2 / Q2)",
    niveau: "Leistungsfach / LK",
    fileType: "md",
    fileName: "Der_Sandmann_Abitur_Analyse_BW.md",
    fileSizeBytes: 34200,
    tags: ["#DerSandmann", "#SchwarzeRomantik", "#Abitur2027", "#Pflichtlektüre"],
    authorId: "user-jonas-klein",
    authorName: "Jonas Klein",
    authorInitials: "JK",
    authorSchoolInfo: "Gymnasium • Baden-Württemberg",
    upvotes: 118,
    downloads: 374,
    createdAt: "2026-12-02T19:15:00.000Z",
    verifiedOriginal: true,
    markdownContent: `# E.T.A. Hoffmann: „Der Sandmann“ (1816)

> **Klausur-Tipp (BW Abitur):** Achte in jeder Textanalyse besonders auf die **Erzählperspektive** (Verunsicherung des Lesers!) und das **Spannungsfeld zwischen Aufklärung (Clara) und Schwarzer Romantik (Nathanael)**.

## 1. Aufbau & Erzähltechnik

Die Erzählung zerfällt bewusst in zwei strukturell unterschiedliche Teile:

1. **Drei einleitende Briefe** (Nathanael → Lothar, Clara → Nathanael, Nathanael → Lothar):
   - Unmittelbare Innensicht auf Nathanaels Trauma und Claras rationale Gegenposition.
   - Der Leser erfährt subjektive Deutungen, ohne objektive Sicherheit zu besitzen.
2. **Herausgeberbericht / auktorial-personaler Erzähler**:
   - Durchbricht die Illusion der Fiktion (*Leseranrede*), diskutiert selbst über das „Wunderbare“ im Alltag.
   - Starke Innenperspektive Nathanaels wechselt mit distanziert-ironischer Außensicht (z. B. bei der Tee-Gesellschaft rund um Olimpia).

---

## 2. Zentrale Figurenkonstellation

| Figur | Weltbild / Prinzip | Beziehung zu Nathanael | Zentrale Symbole |
| :--- | :--- | :--- | :--- |
| **Nathanael** | Romantisch, traumatisiert, solipsistisch | Protagonist zwischen Wahn & Wirklichkeit | Perspektivglas, Gedicht, Feuerkreis |
| **Clara** | Aufklärerisch-rational, besonnen | Verlobte; versucht Nathanael zu erden („kaltes Gemüt“ aus seiner Sicht) | Helles Licht, klarer Blick |
| **Olimpia** | Lebloser Automat (Spalanzanis „Tochter“) | Projektionsfläche für Nathanaels Narzissmus („Ach!“) | Starre Augen, mechanischer Tanz |
| **Coppelius / Coppola** | Bedrohliche Vater-Spaltung / Alchemist | Auslöser des Kindheitstraumas & Wahnsinns | Augenraub, Brillen, Barometer |

---

## 3. Leitmotiv-Analyse für die Klausur

### Das Augen-Motiv
- **Symbol für Erkenntnis, Seele und Verletzlichkeit:** Bereits das Ammenmärchen vom Sandmann bedroht die Augen als Fenster zur Welt.
- **Taschenperspektiv (Coppola):** Verzerrt die Wahrnehmung. Durch das Perspektiv wird die tote Puppe Olimpia scheinbar lebendig, während Clara am Ende als „lebloses Holzpüppchen“ verkannt wird.

### Feuer & Kreisbewegung
- Wiederkehrende Motive (*„Feuerkreis, dreh dich!“*, *„Sköne Oke“*, Rathausturm) markieren den Verlust der Kontrolle und den Ausbruch des Wahnsinns.

### Automatenthematik (Kritik an der Gesellschaft)
- Hoffmann kritisiert eine **oberflächliche bürgerliche Gesellschaft**, die nicht merkt, dass Olimpia eine Maschine ist, solange sie nur perfekt im Takt singt, tanzt und *„Ach!“* seufzt.

---

## 4. Checkliste für den Aufsatz
- [x] **Einleitung:** Titel, Autor, Erscheinungsjahr (1816), Epoche (**Schwarze Romantik**), kurze Einordnung der Textstelle.
- [x] **Erzählweise prüfen:** Wird aus Nathanaels erlebter Rede erzählt oder kommentiert der Erzähler ironisch?
- [x] **Deutungshypothese:** Steht ein innerpsychischer Konflikt (Verdrängung nach Freud) oder eine übernatürliche Macht im Vordergrund? (Beides bleibt bewusst ambig!)
`,
  },
  {
    id: "mat-bio-mitose-meiose-nrw",
    title: "Mitose vs. Meiose & Proteinbiosynthese – Visuelles Lernposter (Sketchnote)",
    description:
      "Hochauflösende Übersichtsgrafik für den Biologie-Leistungskurs: Alle Phasen von Mitose und Meiose (inkl. Crossing-Over & Ploidiegrad) sowie der Ablauf von Transkription, Prozessierung und Translation am Ribosom.",
    fach: "Biologie",
    bundesland: "Nordrhein-Westfalen",
    schulform: "Gymnasium",
    klassenstufe: "12. Klasse (J1 / Q1)",
    niveau: "Leistungsfach / LK",
    fileType: "png",
    fileName: "Biologie_Mitose_Meiose_Proteinbiosynthese_Sketchnote.png",
    fileSizeBytes: 2140000,
    tags: ["#Genetik", "#Zellbiologie", "#Sketchnote", "#Q1"],
    authorId: "maya-weber-demo",
    authorName: "Maya Weber",
    authorInitials: "MW",
    authorSchoolInfo: "Gymnasium • Bayern",
    upvotes: 96,
    downloads: 285,
    createdAt: "2026-12-01T14:20:00.000Z",
    imageSvgPreset: "mitose",
    verifiedOriginal: true,
  },
  {
    id: "mat-geschichte-weimar-anki",
    title: "Weimarer Republik & Scheitern der ersten Demokratie (1918–1933) – 8 Anki-Karten",
    description:
      "Kompaktes Anki-Lernkartendeck für die Geschichtsklausur in Berlin: Novemberrevolution, Weimarer Reichsverfassung (Art. 25 & 48), Krisenjahr 1923, Goldene Zwanziger und Präsidialkabinette.",
    fach: "Geschichte",
    bundesland: "Berlin",
    schulform: "Gesamtschule",
    klassenstufe: "12. Klasse (J1 / Q1)",
    niveau: "Basisfach / GK",
    fileType: "apkg",
    fileName: "Weimarer_Republik_1918_1933_Anki.apkg",
    fileSizeBytes: 540000,
    tags: ["#WeimarerRepublik", "#Anki", "#Klausur", "#Zeitstrahl"],
    authorId: "user-tarek",
    authorName: "Tarek Al-Mansoor",
    authorInitials: "TA",
    authorSchoolInfo: "Gesamtschule • Berlin",
    upvotes: 84,
    downloads: 219,
    createdAt: "2026-11-30T11:05:00.000Z",
    verifiedOriginal: true,
    ankiCards: [
      {
        front: "Was war die sogenannte „Dolchstoßlegende“ und welche politische Funktion erfüllte sie?",
        back: "Rechtskonservative Verschwörungserzählung: Das deutsche Heer sei im 1. Weltkrieg ‚im Felde unbesiegt‘ geblieben und erst durch Revolutionäre in der Heimat von hinten erdolcht worden. Sie delegitimierte die demokratischen ‚Novemberverbrecher‘ und belastete die Republik schwer.",
        deckTag: "Mythos & Belastung",
      },
      {
        front: "Welche problematischen Machtbefugnisse hatte der Reichspräsident laut Art. 25 & Art. 48 WRV?",
        back: "Art. 25: Recht zur Auflösung des Reichstags. Art. 48: Notverordnungsrecht (Regieren ohne Parlament im Ausnahmezustand). Beide ermöglichten ab 1930 die autoritären Präsidialkabinette (‚Ersatzkaiser‘).",
        deckTag: "Verfassung",
      },
      {
        front: "Warum gilt 1923 als das zentrale Krisenjahr der Weimarer Republik?",
        back: "Ruhrbesetzung durch Frankreich/Belgien -> passiver Widerstand -> Hyperinflation; dazu Putschversuche von rechts (Hitler-Ludendorff-Putsch) und links (Deutscher Oktober) sowie Separatismus im Rheinland.",
        deckTag: "Krisenjahr 1923",
      },
      {
        front: "Welche Verträge prägten Gustav Stresemanns Außenpolitik (1924–1929)?",
        back: "Dawes-Plan (1924, US-Kredite), Verträge von Locarno (1925, Westgrenzen-Anerkennung), Völkerbundbeitritt (1926), Berliner Vertrag mit UdSSR (1926), Young-Plan (1929).",
        deckTag: "Außenpolitik",
      },
      {
        front: "Was bedeutete Art. 231 des Versailler Vertrags?",
        back: "Der ‚Kriegsschuldartikel‘ wies Deutschland und seinen Verbündeten die Alleinschuld am Ausbruch des 1. Weltkriegs zu und diente als rechtliche Grundlage für Reparationsforderungen.",
        deckTag: "Versailles",
      },
      {
        front: "Wodurch verschärfte die Weltwirtschaftskrise ab 1929 die politische Polarisierung?",
        back: "Abzug von US-Krediten -> Massenarbeitslosigkeit (über 6 Mio. 1932), Verelendung, Scheitern der Großen Koalition 1930 (Streit um Arbeitslosenversicherung) und massiver Zulauf für NSDAP und KPD.",
        deckTag: "Untergang",
      },
      {
        front: "Was war der Kapp-Lüttwitz-Putsch (März 1920) und wie wurde er gestoppt?",
        back: "Rechtsgerichteter Putschversuch von Freikorps und Teilen der Reichswehr unter Wolfgang Kapp gegen die junge Republik. Gestoppt durch einen breiten Generalstreik der Gewerkschaften und Beamtenschaft.",
        deckTag: "Frühe Krisen",
      },
      {
        front: "Welche Wirkung hatte die Einführung der Rentenmark im November 1923?",
        back: "Sie beendete die Hyperinflation schlagartig (1 Rentenmark = 1 Billion Papiermark), schuf Vertrauen durch Bindung an Grund- und Bodenwerte und leitete die Stabilisierungsphase ein.",
        deckTag: "Währungsreform",
      },
    ],
  },
  {
    id: "mat-chemie-saeuren-basen-he",
    title: "Säuren, Basen & pH-Wert-Berechnungen – Brønsted-Theorie & Titration",
    description:
      "Klar strukturierter Chemie-Lernzettel für die EF/E-Phase: Protonendonatoren vs. -akzeptoren, Autoprotolyse des Wassers, starke vs. schwache Säuren, Pufferlösungen und Auswertung von Titrationskurven.",
    fach: "Chemie",
    bundesland: "Hessen",
    schulform: "Gymnasium",
    klassenstufe: "11. Klasse (EF)",
    niveau: "Basisfach / GK",
    fileType: "md",
    fileName: "Saeuren_Basen_pH_Berechnung_Hessen.md",
    fileSizeBytes: 28900,
    tags: ["#SäurenUndBasen", "#Brønsted", "#Titration", "#Klausurvorbereitung"],
    authorId: "user-clara",
    authorName: "Clara Richter",
    authorInitials: "CR",
    authorSchoolInfo: "Gymnasium • Hessen",
    upvotes: 73,
    downloads: 194,
    createdAt: "2026-11-28T18:30:00.000Z",
    verifiedOriginal: true,
    markdownContent: `# Säuren, Basen & pH-Wert (Brønsted)

## 1. Säure-Base-Definition nach Brønsted
- **Säure (Protonendonator):** Teilchen, das ein Proton (\`H⁺\`) abgeben kann.
- **Base (Protonenakzeptor):** Teilchen, das ein Proton (\`H⁺\`) aufnehmen kann.
- **Ampholyte:** Teilchen, die sowohl Protonen aufnehmen als auch abgeben können (z. B. \`H₂O\`, \`HCO₃⁻\`).

> **Merksatz:** Jede Säure-Base-Reaktion ist eine **Protolyse** (Protonenübergang) mit zwei korrespondierenden Säure-Base-Paaren.

---

## 2. Der pH-Wert & Autoprotolyse des Wassers

Das Ionenprodukt des Wassers bei \`25 °C\` beträgt:
\`K_W = c(H₃O⁺) · c(OH⁻) = 10⁻¹⁴ mol²/L²\`

Daraus folgt der Zusammenhang:
- \`pH = −lg(c(H₃O⁺))\`
- \`pOH = −lg(c(OH⁻))\`
- \`pH + pOH = 14\`

## 3. Rechenformeln für Klausuren

| Fall | Näherungsformel | Bedingung |
| :--- | :--- | :--- |
| **Starke Säure** (\`pKs < 0\`) | \`pH = −lg(c₀(HA))\` | Vollständige Protolyse |
| **Schwache Säure** (\`pKs > 4\`) | \`pH = ½ · (pKs − lg(c₀))\` | Vernachlässigung von \`c(H₃O⁺)\` im Nenner |
| **Starke Base** | \`pOH = −lg(c₀(B))\`, dann \`pH = 14 − pOH\` | Vollständige Protolyse |
| **Pufferlösung** | \`pH = pKs + lg(c(A⁻) / c(HA))\` | Henderson-Hasselbalch-Gleichung |

---

## 4. Titrationskurve richtig auswerten
1. **Äquivalenzpunkt (ÄP):** Stoffmengenverhältnis stimmt exakt (\`n(Säure) = n(Base)\` bei einprotonigen Säuren). Bei schwachen Säuren mit starker Base liegt der ÄP im **basischen Bereich (\`pH > 7\`)**!
2. **Halbäquivalenzpunkt (HÄP):** Genau die Hälfte der Säure wurde neutralisiert. Es gilt: **\`pH = pKs\`** (beste Pufferwirkung!).
`,
  },
  {
    id: "mat-physik-induktion-sn",
    title: "Elektrodynamik & Induktion – Magnetischer Fluss, Lenzsche Regel & Transformator",
    description:
      "Formelsammlung und Verständnis-Guide für den Physik-LK in Sachsen: Lorentzkraft, Induktionsgesetz (Flächen- & Flussdichteänderung), Selbstinduktion, Wechselstromgenerator und Energieübertragung.",
    fach: "Physik",
    bundesland: "Sachsen",
    schulform: "Gymnasium",
    klassenstufe: "13. Klasse (J2 / Q2)",
    niveau: "Leistungsfach / LK",
    fileType: "pdf",
    fileName: "Physik_Induktion_Formelsammlung_Sachsen.pdf",
    fileSizeBytes: 980000,
    tags: ["#Induktion", "#LenzscheRegel", "#Formelsammlung", "#Abitur"],
    authorId: "user-lukas",
    authorName: "Lukas Bergmann",
    authorInitials: "LB",
    authorSchoolInfo: "Gymnasium • Sachsen",
    upvotes: 67,
    downloads: 241,
    createdAt: "2026-11-26T09:50:00.000Z",
    pageCount: 3,
    verifiedOriginal: true,
    pdfSections: [
      {
        heading: "1. Magnetischer Fluss & Allgemeines Induktionsgesetz",
        bullets: [
          "Magnetischer Fluss Phi = B * A * cos(alpha) (Einheit: Weber, 1 Wb = 1 V*s = 1 T*m^2).",
          "Induktionsgesetz (Faraday): U_ind = -N * (dPhi / dt).",
          "Zwei Fälle unterscheiden: B konst. und A(t) ändert sich (Leiterschaukel/Rotation) ODER A konst. und B(t) ändert sich (Spule im Wechselfeld).",
        ],
      },
      {
        heading: "2. Lenzsche Regel (Energieerhaltung)",
        bullets: [
          "Der Induktionsstrom ist stets so gerichtet, dass sein eigenes Magnetfeld der Ursache seiner Entstehung entgegenwirkt.",
          "Begründung über Energieerhaltung: Würde er die Bewegung verstärken, entstünde ein Perpetuum Mobile.",
        ],
      },
      {
        heading: "3. Selbstinduktion & Spulenenergie",
        bullets: [
          "Selbstinduktionsspannung: U_ind = -L * (dI / dt) mit Induktivität L (Einheit Henry, H).",
          "L einer langen Zylinderspule: L = mu_0 * mu_r * (N^2 * A) / l.",
          "Magnetische Feldenergie in der Spule: E_mag = 0.5 * L * I^2.",
        ],
      },
    ],
  },
  {
    id: "mat-info-sql-normalisierung",
    title: "SQL, ER-Modellierung & Normalformen (1NF–3NF) – Spickzettel & Übungen",
    description:
      "Praxisnahe Zusammenfassung für Informatik (Berufsschule / FOS / Oberstufe): Kardinalitäten in Chen-Notation, Transformation in Relationenmodell, 1./2./3. Normalform und die wichtigsten SQL-Joins & Aggregationen.",
    fach: "Informatik",
    bundesland: "Bundesweit",
    schulform: "Berufsschule / FOS / BOS",
    klassenstufe: "12. Klasse (J1 / Q1)",
    niveau: "Allgemein",
    fileType: "md",
    fileName: "SQL_ER_Normalisierung_Spickzettel.md",
    fileSizeBytes: 22400,
    tags: ["#Datenbanken", "#SQL", "#Normalisierung", "#FOS"],
    authorId: "user-nico",
    authorName: "Nico Hartmann",
    authorInitials: "NH",
    authorSchoolInfo: "FOS Technik • Bundesweit",
    upvotes: 91,
    downloads: 312,
    createdAt: "2026-11-25T20:10:00.000Z",
    verifiedOriginal: true,
    markdownContent: `# Datenbanken: ER-Modell, Normalisierung & SQL

## 1. Vom ER-Diagramm zum Relationenmodell
1. **1:1-Beziehung:** Primärschlüssel einer Seite als Fremdschlüssel auf der anderen Seite aufnehmen.
2. **1:n-Beziehung:** Der Primärschlüssel der **1-Seite** wandert als Fremdschlüssel in die **n-Seite**!
3. **m:n-Beziehung:** Immer eine eigene **Verknüpfungstabelle** mit beiden Primärschlüsseln als zusammengesetzten Schlüssel anlegen.

---

## 2. Normalformen (kurz & knackig)
- **1. Normalform (1NF):** Alle Attributwerte sind **atomar** (keine Aufzählungen in einer Zelle, z. B. PLZ und Ort trennen).
- **2. Normalform (2NF):** 1NF erfüllt **UND** jedes Nichtschlüsselattribut hängt **voll funktional** vom gesamten Primärschlüssel ab (relevant bei zusammengesetzten Schlüsseln!).
- **3. Normalform (3NF):** 2NF erfüllt **UND** kein Nichtschlüsselattribut hängt **transitiv** über ein anderes Nichtschlüsselattribut vom Schlüssel ab (z. B. \`KundenID -> PLZ -> Ort\` aufteilen!).

---

## 3. Wichtige SQL-Abfragen

\`\`\`sql
-- Durchschnittsnote je Fach mit mindestens 3 Klausuren
SELECT f.name AS fach, ROUND(AVG(n.punkte), 1) AS schnitt
FROM noten n
INNER JOIN faecher f ON n.fach_id = f.id
WHERE n.schuljahr = '2026/27'
GROUP BY f.name
HAVING COUNT(*) >= 3
ORDER BY schnitt DESC;
\`\`\`

> **Prüfungsfalle:** \`WHERE\` filtert **vor** dem Gruppieren (einzelne Zeilen), \`HAVING\` filtert **nach** \`GROUP BY\` (Aggregatwerte)!
`,
  },
  {
    id: "mat-englisch-realschule-nds",
    title: "Abschlussprüfung Englisch: Globalisation, Environment & Essay-Formulierungen",
    description:
      "Perfekt für die Realschul-Abschlussprüfung in Niedersachsen (Klasse 10): Strukturierte Textbausteine für Comment/Essay, Mediation-Strategien und Themenvokabular zu Klimawandel & Globalisierung.",
    fach: "Englisch",
    bundesland: "Niedersachsen",
    schulform: "Realschule",
    klassenstufe: "10. Klasse",
    niveau: "Allgemein",
    fileType: "pdf",
    fileName: "Englisch_Abschlusspruefung_Phrases_NDS.pdf",
    fileSizeBytes: 615000,
    tags: ["#Abschlussprüfung", "#Writing", "#Mediation", "#Vokabeln"],
    authorId: "user-hannah",
    authorName: "Hannah Schröder",
    authorInitials: "HS",
    authorSchoolInfo: "Realschule • Niedersachsen",
    upvotes: 54,
    downloads: 168,
    createdAt: "2026-11-22T15:45:00.000Z",
    pageCount: 3,
    verifiedOriginal: true,
    pdfSections: [
      {
        heading: "1. Struktur eines Comment / Argumentative Essay",
        bullets: [
          "Introduction: Hook + Thema vorstellen + klare Fragestellung (z. B. 'Nowadays, fast fashion plays a major role in young people's lives...').",
          "Main Part (Pro & Contra): Pro-Argumente mit Beispielen -> Überleitung ('On the other hand...') -> Contra-Argumente (eigenes stärkstes Argument ans Ende!).",
          "Conclusion: Kurze Zusammenfassung + eigene begründete Meinung ('All in all, I am convinced that...').",
        ],
      },
      {
        heading: "2. High-Scoring Linking Words",
        bullets: [
          "Aufzählen: Firstly / In addition to this / Furthermore / Moreover",
          "Kontrast: However / Nevertheless / In contrast to / Although",
          "Beispiele & Folgen: For instance / Therefore / As a consequence / Consequently",
        ],
      },
      {
        heading: "3. Wichtige Mediation-Tipps",
        bullets: [
          "Nie Wort-für-Wort übersetzen, sondern sinngemäß für den Adressaten zusammenfassen!",
          "Adressatengerecht formulieren (E-Mail an Austauschschüler = informell; Artikel = sachlich).",
          "Kulturspezifische Begriffe wie 'Abitur' oder 'Pfand' kurz auf Englisch erklären.",
        ],
      },
    ],
  },
  {
    id: "mat-physik-optik-hh",
    title: "Geometrische Optik: Linsengleichung, Strahlengänge & Brechung – Übersichtsgrafik",
    description:
      "Anschauliches Merkblatt für Klasse 8 (Gesamtschule/Gymnasium): Die 3 Konstruktionsstrahlen an der Sammellinse, reelle vs. virtuelle Bilder und Linsengleichung leicht gemerkt.",
    fach: "Physik",
    bundesland: "Hamburg",
    schulform: "Gesamtschule",
    klassenstufe: "8. Klasse",
    niveau: "Allgemein",
    fileType: "png",
    fileName: "Optik_Sammellinse_Strahlengaenge_Klasse8.png",
    fileSizeBytes: 1290000,
    tags: ["#Optik", "#Klassenarbeit", "#Strahlengang", "#Mittelstufe"],
    authorId: "user-emma",
    authorName: "Emma Lindner",
    authorInitials: "EL",
    authorSchoolInfo: "Stadtteilschule • Hamburg",
    upvotes: 48,
    downloads: 143,
    createdAt: "2026-11-20T13:10:00.000Z",
    imageSvgPreset: "optik",
    verifiedOriginal: true,
  },
  {
    id: "mat-wirtschaft-vwl-sh",
    title: "Wirtschaftskreislauf, Marktgleichgewicht & Soziale Marktwirtschaft – Anki-Deck",
    description:
      "Lernkarten für Wirtschaft/VWL an Berufsschule und Wirtschaftsgymnasium: Erweiterter Wirtschaftskreislauf, Angebots-/Nachfragekurve, Konsumentenrente und Prinzipien nach Ludwig Erhard.",
    fach: "Wirtschaft",
    bundesland: "Schleswig-Holstein",
    schulform: "Berufsschule / FOS / BOS",
    klassenstufe: "11. Klasse (EF)",
    niveau: "Allgemein",
    fileType: "apkg",
    fileName: "VWL_Marktgleichgewicht_Wirtschaftskreislauf.apkg",
    fileSizeBytes: 420000,
    tags: ["#VWL", "#Marktgleichgewicht", "#Anki", "#Berufsschule"],
    authorId: "user-felix",
    authorName: "Felix Neumann",
    authorInitials: "FN",
    authorSchoolInfo: "Berufliches Gymnasium • Schleswig-Holstein",
    upvotes: 41,
    downloads: 112,
    createdAt: "2026-11-18T17:00:00.000Z",
    verifiedOriginal: true,
    ankiCards: [
      {
        front: "Wann entsteht auf einem vollkommenen Markt das Marktgleichgewicht?",
        back: "Beim Gleichgewichtspreis p*: Die angebotene Menge entspricht exakt der nachgefragten Menge (Schnittpunkt von Angebots- und Nachfragekurve, maximale Markträumung).",
        deckTag: "Marktmodell",
      },
      {
        front: "Was passiert bei einem staatlichen Höchstpreis unterhalb des Gleichgewichtspreises?",
        back: "Es entsteht ein Nachfrageüberhang (Warenknappheit / Warteschlangen / Schwarzmarktgefahr), da die Nachfrage steigt, aber weniger Anbieter zu diesem Preis produzieren.",
        deckTag: "Staatseingriff",
      },
      {
        front: "Welche Akteure gehören zum erweiterten Wirtschaftskreislauf?",
        back: "Private Haushalte, Unternehmen, Staat, Kapitalsammelstellen (Banken) und das Ausland.",
        deckTag: "Kreislauf",
      },
      {
        front: "Was ist der Unterschied zwischen freier Marktwirtschaft und sozialer Marktwirtschaft?",
        back: "Die soziale Marktwirtschaft verbindet Wettbewerb und Privateigentum mit sozialem Ausgleich (Sozialversicherungen, Kündigungsschutz, Kartellrecht) durch den Staat.",
        deckTag: "Wirtschaftsordnung",
      },
    ],
  },
  {
    id: "mat-mathe-prozent-rlp",
    title: "Prozentrechnung, Dreisatz & Zinsrechnung – Schritt-für-Schritt-Lernzettel",
    description:
      "Einfach erklärte Schritt-für-Schritt-Anleitung für die 7. Klasse: Grundwert (G), Prozentwert (W), Prozentsatz (p%) mit Dreieck-Trick, Rabatt/Mehrwertsteuer und Jahreszinsen.",
    fach: "Mathematik",
    bundesland: "Rheinland-Pfalz",
    schulform: "Hauptschule",
    klassenstufe: "7. Klasse",
    niveau: "Allgemein",
    fileType: "pdf",
    fileName: "Prozentrechnung_Dreisatz_Klasse7_RLP.pdf",
    fileSizeBytes: 510000,
    tags: ["#Prozentrechnung", "#Dreisatz", "#Mittelstufe", "#Übungen"],
    authorId: "user-samira",
    authorName: "Samira Kaya",
    authorInitials: "SK",
    authorSchoolInfo: "Realschule plus • Rheinland-Pfalz",
    upvotes: 62,
    downloads: 205,
    createdAt: "2026-11-15T10:25:00.000Z",
    pageCount: 2,
    verifiedOriginal: true,
    pdfSections: [
      {
        heading: "1. Die 3 Begriffe sicher erkennen",
        bullets: [
          "Grundwert G: Das Ganze (immer 100%, z. B. ursprünglicher Preis einer Jacke).",
          "Prozentsatz p%: Der Anteil in Prozent (Zahl mit %-Zeichen).",
          "Prozentwert W: Der tatsächliche Anteil (z. B. 15 Euro Rabatt).",
        ],
      },
      {
        heading: "2. Formeln & Dreisatz",
        bullets: [
          "Prozentwert berechnen: W = G * (p / 100)",
          "Prozentsatz berechnen: p% = (W / G) * 100%",
          "Grundwert berechnen: G = (W / p) * 100",
          "Dreisatz-Tipp: Immer zuerst auf 1% (oder 10%) herunterrechnen, danach auf die gesuchte Prozentzahl hochrechnen.",
        ],
      },
      {
        heading: "3. Zinsrechnung für 1 Jahr",
        bullets: [
          "Kapital K entspricht G, Zinssatz p% bleibt p%, Zinsen Z entsprechen W.",
          "Jahreszinsen: Z = K * (p / 100). Für t Tage: Z_t = Z * (t / 360).",
        ],
      },
    ],
  },
];

export const INITIAL_COMMENTS: MaterialComment[] = [
  {
    id: "com-1",
    materialId: "mat-stochastik-abi-by",
    authorId: "user-jonas-klein",
    authorName: "Jonas Klein",
    authorInitials: "JK",
    authorBadge: "Abi-Retter",
    type: "feedback",
    content:
      "Mega strukturiert! Besonders der Hinweis zu P(X ≥ k) = 1 − P(X ≤ k − 1) im WTR hat mir in der Vorabi-Klausur direkt 3 Punkte gerettet.",
    createdAt: "2026-12-03T18:20:00.000Z",
  },
  {
    id: "com-2",
    materialId: "mat-stochastik-abi-by",
    authorId: "user-clara",
    authorName: "Clara Richter",
    authorInitials: "CR",
    type: "frage",
    content:
      "Kurze Frage zu Abschnitt 3: Reicht beim zweiseitigen Hypothesentest im bayerischen Abi, wenn man jedes Ende auf α/2 = 2,5% prüft?",
    createdAt: "2026-12-03T19:45:00.000Z",
  },
  {
    id: "com-3",
    materialId: "mat-stochastik-abi-by",
    authorId: "maya-weber-demo",
    authorName: "Maya Weber",
    authorInitials: "MW",
    authorBadge: "Autorin",
    type: "korrektur",
    content:
      "Ja genau! Bei einem Signifikanzniveau von α = 5% teilst du symmetrisch auf beide Verwerfungsbereiche je ≤ 2,5% auf (links P(X ≤ k₁) ≤ 0,025 und rechts P(X ≥ k₂) ≤ 0,025).",
    createdAt: "2026-12-03T20:10:00.000Z",
  },
  {
    id: "com-4",
    materialId: "mat-sandmann-deutsch-bw",
    authorId: "maya-weber-demo",
    authorName: "Maya Weber",
    authorInitials: "MW",
    type: "feedback",
    content:
      "Die Tabelle zur Figurenkonstellation bringt den Kontrast Clara vs. Olimpia perfekt auf den Punkt. Direkt gespeichert!",
    createdAt: "2026-12-03T09:15:00.000Z",
  },
  {
    id: "com-5",
    materialId: "mat-chemie-saeuren-basen-he",
    authorId: "user-nico",
    authorName: "Nico Hartmann",
    authorInitials: "NH",
    type: "korrektur",
    content:
      "Hinweis: Die Näherungsformel für schwache Säuren gilt zuverlässig ab pKs > 4 (bzw. wenn höchstens ~5% protolysiert sind), sonst quadratische Gleichung (Ostwaldsches Verdünnungsgesetz) verwenden.",
    createdAt: "2026-11-29T14:30:00.000Z",
  },
];
