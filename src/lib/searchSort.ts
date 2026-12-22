export const SORT_LABELS = {
  pertinence: "Pertinence",
  seeders: "Seeders",
  size: "Taille",
  date: "Date",
} as const;

export type SortKey = keyof typeof SORT_LABELS;
export type SortDir = "desc" | "asc";

export const API_SORT: Record<SortKey, string> = {
  pertinence: "relevance",
  seeders: "seeders",
  size: "size",
  date: "createdAt",
};
