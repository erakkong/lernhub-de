export type MaterialFileType = "pdf" | "png" | "jpg" | "md" | "apkg";

export type Bundesland =
  | "Bundesweit"
  | "Baden-Württemberg"
  | "Bayern"
  | "Berlin"
  | "Brandenburg"
  | "Bremen"
  | "Hamburg"
  | "Hessen"
  | "Mecklenburg-Vorpommern"
  | "Niedersachsen"
  | "Nordrhein-Westfalen"
  | "Rheinland-Pfalz"
  | "Saarland"
  | "Sachsen"
  | "Sachsen-Anhalt"
  | "Schleswig-Holstein"
  | "Thüringen";

export type Schulform =
  | "Gymnasium"
  | "Realschule"
  | "Gesamtschule"
  | "Hauptschule"
  | "Berufsschule / FOS / BOS";

export type Klassenstufe =
  | "5. Klasse"
  | "6. Klasse"
  | "7. Klasse"
  | "8. Klasse"
  | "9. Klasse"
  | "10. Klasse"
  | "11. Klasse (EF)"
  | "12. Klasse (J1 / Q1)"
  | "13. Klasse (J2 / Q2)"
  | "Abitur";

export type Fach =
  | "Mathematik"
  | "Deutsch"
  | "Englisch"
  | "Biologie"
  | "Chemie"
  | "Physik"
  | "Geschichte"
  | "Informatik"
  | "Politik/Gemeinschaftskunde"
  | "Wirtschaft"
  | "Geografie"
  | "Ethik"
  | "Kunst"
  | "Musik"
  | "Französisch"
  | "Spanisch"
  | "Latein";

export type Kursniveau = "Leistungsfach / LK" | "Basisfach / GK" | "Allgemein";

export type SortOption = "newest" | "top_rated" | "most_downloaded";

export interface AnkiCardPreview {
  front: string;
  back: string;
  deckTag?: string;
}

export interface MaterialComment {
  id: string;
  materialId: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorBadge?: string;
  type: "frage" | "korrektur" | "feedback";
  content: string;
  createdAt: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  description: string;
  fach: Fach;
  bundesland: Bundesland;
  schulform: Schulform;
  klassenstufe: Klassenstufe;
  niveau: Kursniveau;
  fileType: MaterialFileType;
  fileName: string;
  fileSizeBytes: number;
  tags: string[];
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorSchoolInfo: string;
  upvotes: number;
  downloads: number;
  createdAt: string;
  // Content / preview sources
  markdownContent?: string;
  pdfSections?: { heading: string; bullets: string[] }[];
  imageSvgPreset?: "mitose" | "optik" | "syntax" | "custom";
  imageDataUrl?: string;
  ankiCards?: AnkiCardPreview[];
  hasUploadedBlob?: boolean;
  storagePath?: string;
  storageUrl?: string;
  pageCount?: number;
  verifiedOriginal: boolean;
}

export interface MaterialFilters {
  query: string;
  bundesland: Bundesland | "Alle";
  schulform: Schulform | "Alle";
  klassenstufe: Klassenstufe | "Alle";
  fach: Fach | "Alle";
  niveau: Kursniveau | "Alle";
  sort: SortOption;
}

export type ReportReason =
  | "copyright"
  | "error"
  | "inappropriate"
  | "wrong_category";

export interface MaterialReport {
  id: string;
  materialId: string;
  reason: ReportReason;
  details: string;
  createdAt: string;
  reporterId?: string;
  status?: "open" | "resolved";
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: "student" | "admin";
  bundesland: Bundesland;
  schulform: Schulform;
  klassenstufe: Klassenstufe;
  authProvider: "email" | "discord" | "google" | "demo";
  joinedAt: string;
  bio?: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  conditionText: string;
}
