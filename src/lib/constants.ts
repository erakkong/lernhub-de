import {
  BadgeDefinition,
  Bundesland,
  Fach,
  Klassenstufe,
  Kursniveau,
  MaterialFileType,
  MaterialFilters,
  ReportReason,
  Schulform,
  SortOption,
} from "@/types";

export const PLATFORM_NAME = "LernHub DE";
export const MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const BUNDESLAENDER: Bundesland[] = [
  "Bundesweit",
  "Baden-Württemberg",
  "Bayern",
  "Berlin",
  "Brandenburg",
  "Bremen",
  "Hamburg",
  "Hessen",
  "Mecklenburg-Vorpommern",
  "Niedersachsen",
  "Nordrhein-Westfalen",
  "Rheinland-Pfalz",
  "Saarland",
  "Sachsen",
  "Sachsen-Anhalt",
  "Schleswig-Holstein",
  "Thüringen",
];

export const SCHULFORMEN: Schulform[] = [
  "Gymnasium",
  "Realschule",
  "Gesamtschule",
  "Hauptschule",
  "Berufsschule / FOS / BOS",
];

export const KLASSENSTUFEN: Klassenstufe[] = [
  "5. Klasse",
  "6. Klasse",
  "7. Klasse",
  "8. Klasse",
  "9. Klasse",
  "10. Klasse",
  "11. Klasse (EF)",
  "12. Klasse (J1 / Q1)",
  "13. Klasse (J2 / Q2)",
  "Abitur",
];

export const FAECHER: Fach[] = [
  "Mathematik",
  "Deutsch",
  "Englisch",
  "Biologie",
  "Chemie",
  "Physik",
  "Geschichte",
  "Informatik",
  "Politik/Gemeinschaftskunde",
  "Wirtschaft",
  "Geografie",
  "Ethik",
  "Kunst",
  "Musik",
  "Französisch",
  "Spanisch",
  "Latein",
];

export const KURSNIVEAUS: Kursniveau[] = [
  "Leistungsfach / LK",
  "Basisfach / GK",
  "Allgemein",
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Neueste" },
  { value: "top_rated", label: "Am besten bewertet" },
  { value: "most_downloaded", label: "Meiste Downloads" },
];

export const DEFAULT_FILTERS: MaterialFilters = {
  query: "",
  bundesland: "Alle",
  schulform: "Alle",
  klassenstufe: "Alle",
  fach: "Alle",
  niveau: "Alle",
  sort: "newest",
};

export const FILE_TYPE_META: Record<
  MaterialFileType,
  { label: string; shortLabel: string; mimeTypes: string[]; extensions: string[]; badgeClass: string }
> = {
  pdf: {
    label: "PDF-Dokument",
    shortLabel: "PDF",
    mimeTypes: ["application/pdf"],
    extensions: [".pdf"],
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
  },
  png: {
    label: "Bild (PNG)",
    shortLabel: "PNG",
    mimeTypes: ["image/png"],
    extensions: [".png"],
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  },
  jpg: {
    label: "Bild (JPG)",
    shortLabel: "JPG",
    mimeTypes: ["image/jpeg", "image/jpg"],
    extensions: [".jpg", ".jpeg"],
    badgeClass: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30",
  },
  md: {
    label: "Markdown-Notiz",
    shortLabel: "MD",
    mimeTypes: ["text/markdown", "text/plain"],
    extensions: [".md"],
    badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
  },
  apkg: {
    label: "Anki-Deck",
    shortLabel: "Anki",
    mimeTypes: ["application/octet-stream", "application/zip"],
    extensions: [".apkg"],
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  },
};

export const FACH_BADGE_COLORS: Record<Fach, string> = {
  Mathematik: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/25",
  Deutsch: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/25",
  Englisch: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/25",
  Biologie: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  Chemie: "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/25",
  Physik: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/25",
  Geschichte: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25",
  Informatik: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/25",
  "Politik/Gemeinschaftskunde": "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/25",
  Wirtschaft: "bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/25",
  Geografie: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/25",
  Ethik: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-400 border-fuchsia-500/25",
  Kunst: "bg-pink-500/15 text-pink-700 dark:text-pink-400 border-pink-500/25",
  Musik: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/25",
  Französisch: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/25",
  Spanisch: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/25",
  Latein: "bg-stone-500/15 text-stone-700 dark:text-stone-300 border-stone-500/25",
};

export const REPORT_REASONS: { value: ReportReason; label: string; description: string }[] = [
  {
    value: "copyright",
    label: "Urheberrechtsverletzung",
    description: "z. B. abfotografierte Schulbuchseiten, Arbeitsblätter von Verlagen oder geklaute Inhalte.",
  },
  {
    value: "error",
    label: "Inhaltliche Fehler",
    description: "Schwerwiegende sachliche oder mathematische Fehler im Material.",
  },
  {
    value: "wrong_category",
    label: "Falsche Kategorie / Metadaten",
    description: "Bundesland, Fach oder Klassenstufe stimmt nicht mit dem Inhalt überein.",
  },
  {
    value: "inappropriate",
    label: "Spam oder unangemessen",
    description: "Werbung, leere Dateien oder beleidigende Inhalte.",
  },
];

export const SUGGESTED_TAGS = [
  "#Abitur2027",
  "#Klausur",
  "#Formelsammlung",
  "#Zusammenfassung",
  "#Lernzettel",
  "#Klausurvorbereitung",
  "#Oberstufe",
  "#Prüfung",
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first_upload",
    title: "Erster Upload",
    description: "Du hast deinen ersten Lernzettel mit der Community geteilt.",
    icon: "Upload",
    xpBonus: 50,
    conditionText: "1 Lernzettel hochladen",
  },
  {
    id: "abi_retter",
    title: "Abi-Retter",
    description: "Oberstufen- oder Abitur-Material geteilt oder über 25 Upvotes erhalten.",
    icon: "GraduationCap",
    xpBonus: 120,
    conditionText: "Abi/Oberstufen-Upload oder 25+ Upvotes",
  },
  {
    id: "hundred_downloads",
    title: "100 Downloads",
    description: "Deine Lernmaterialien wurden über 100-mal heruntergeladen.",
    icon: "Download",
    xpBonus: 150,
    conditionText: "100+ Downloads insgesamt",
  },
  {
    id: "wissens_teiler",
    title: "Wissens-Teiler",
    description: "Mindestens 3 verschiedene Lernmaterialien veröffentlicht.",
    icon: "Layers",
    xpBonus: 100,
    conditionText: "3+ Uploads",
  },
  {
    id: "community_helfer",
    title: "Community-Helfer",
    description: "Mindestens einen hilfreichen Kommentar oder Hinweis verfasst.",
    icon: "MessageSquareHeart",
    xpBonus: 40,
    conditionText: "1+ Kommentar verfassen",
  },
  {
    id: "qualitaets_siegel",
    title: "Qualitäts-Siegel",
    description: "Insgesamt über 100 Upvotes von Mitschülerinnen und Mitschülern erhalten.",
    icon: "Award",
    xpBonus: 250,
    conditionText: "100+ erhaltene Upvotes",
  },
];
