import {
  Book,
  BookMarked,
  Clapperboard,
  FileText,
  Gamepad2,
  Headphones,
  HelpCircle,
  Music,
  Package,
  Sparkles,
  Tv,
  type LucideIcon,
} from "lucide-react";

export function getCategoryIcon(id: number): { icon: LucideIcon; color: string } {
  if (id === 2060 || id === 5070)
    return { icon: Sparkles, color: "text-pink-600 dark:text-pink-400" };
  if (id === 2070) return { icon: FileText, color: "text-yellow-600 dark:text-yellow-400" };
  if (id >= 2000 && id < 3000)
    return { icon: Clapperboard, color: "text-blue-600 dark:text-blue-400" };
  if (id === 3030) return { icon: Headphones, color: "text-orange-600 dark:text-orange-400" };
  if (id >= 3000 && id < 4000)
    return { icon: Music, color: "text-purple-600 dark:text-purple-400" };
  if (id === 4050) return { icon: Gamepad2, color: "text-green-600 dark:text-green-400" };
  if (id >= 4000 && id < 5000) return { icon: Package, color: "text-zinc-500 dark:text-zinc-400" };
  if (id >= 5000 && id < 6000) return { icon: Tv, color: "text-cyan-600 dark:text-cyan-400" };
  if (id === 7030) return { icon: BookMarked, color: "text-rose-600 dark:text-rose-400" };
  if (id >= 7000) return { icon: Book, color: "text-amber-600 dark:text-amber-400" };
  return { icon: HelpCircle, color: "text-zinc-500" };
}

export const CATEGORY_FILTERS: Array<{
  key: number;
  label: string;
  icon: LucideIcon;
  color: string;
}> = [
  { key: 2000, label: "Films", icon: Clapperboard, color: "text-blue-600 dark:text-blue-400" },
  { key: 5000, label: "Séries", icon: Tv, color: "text-cyan-600 dark:text-cyan-400" },
  { key: 3000, label: "Musique", icon: Music, color: "text-purple-600 dark:text-purple-400" },
  {
    key: 4000,
    label: "Logiciels & Jeux",
    icon: Gamepad2,
    color: "text-green-600 dark:text-green-400",
  },
  { key: 7000, label: "Livres", icon: Book, color: "text-amber-600 dark:text-amber-400" },
  { key: 0, label: "Autres", icon: HelpCircle, color: "text-zinc-500" },
];

export function getCategoryGroup(id: number): number {
  const g = Math.floor(id / 1000) * 1000;
  return CATEGORY_FILTERS.some((c) => c.key === g) ? g : 0;
}

export function isVideoCategory(id: number): boolean {
  const g = Math.floor(id / 1000) * 1000;
  return g === 2000 || g === 5000;
}
