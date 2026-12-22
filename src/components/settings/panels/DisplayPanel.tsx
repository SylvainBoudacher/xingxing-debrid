import { Layers } from "lucide-react";
import { parseRelease } from "@/lib/parseRelease";
import { setAppPref, VIEW_MODE_PREFS } from "@/lib/appPrefs";
import { useAppPrefs } from "@/lib/useAppPrefs";
import type { ViewModePref, ViewPage } from "@/lib/viewMode";
import { SettingsPanel } from "../SettingsPanel";
import { FieldTitle, PanelDivider, Segmented, ViewOptionCard } from "../controls";
import { ReleasesViewSection } from "./ReleasesViewSection";

const EXAMPLE = "Apple.Cider.Vinegar.S01E01.MULTi.1080p.WEB.H265-CHiLL.mkv";

const PAGES: { page: ViewPage; label: string }[] = [
  { page: "search", label: "Recherche" },
  { page: "magnets", label: "Magnets" },
  { page: "library", label: "Bibliothèque" },
];

const PREF_OPTIONS: { value: ViewModePref; label: string }[] = [
  { value: "default", label: "Défaut" },
  { value: "simple", label: "Simplifiée" },
  { value: "detailed", label: "Détaillée" },
];

export function DisplayPanel() {
  const prefs = useAppPrefs();

  const parsed = parseRelease(EXAMPLE);

  return (
    <SettingsPanel
      icon={Layers}
      title="Affichage des listes"
      subtitle="Comment les noms de release s'affichent partout dans l'app."
    >
      <FieldTitle
        title="Style par défaut"
        hint="S'applique à la recherche, aux magnets et à la bibliothèque, sauf exception ci-dessous."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <ViewOptionCard
          label="Simplifiée"
          selected={prefs.defaultViewMode === "simple"}
          onClick={() => setAppPref("defaultViewMode", "simple")}
        >
          <div className="flex items-center gap-1.5 mb-1">
            {parsed.quality && (
              <span className="rounded-md bg-indigo-500/12 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                {parsed.quality}
              </span>
            )}
            {parsed.codec && (
              <span className="rounded-md bg-black/6 dark:bg-white/6 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {parsed.codec}
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white leading-snug">
            {parsed.title}
          </p>
        </ViewOptionCard>

        <ViewOptionCard
          label="Détaillée"
          selected={prefs.defaultViewMode === "detailed"}
          onClick={() => setAppPref("defaultViewMode", "detailed")}
        >
          <p className="text-sm font-semibold text-zinc-900 dark:text-white leading-snug break-all">
            {EXAMPLE}
          </p>
        </ViewOptionCard>
      </div>

      <PanelDivider />

      <FieldTitle
        title="Exceptions par page"
        hint="Laissez « Défaut » pour suivre le style ci-dessus, ou forcez un affichage sur une page précise."
      />

      <div className="space-y-3">
        {PAGES.map(({ page, label }) => (
          <div
            key={page}
            className="flex items-center justify-between gap-4 rounded-xl bg-white dark:bg-zinc-900/80 ring-1 ring-black/8 dark:ring-white/8 px-4 py-3"
          >
            <p className="text-sm font-medium text-zinc-900 dark:text-white">{label}</p>
            <Segmented
              value={prefs[VIEW_MODE_PREFS[page]]}
              options={PREF_OPTIONS}
              onChange={(v) => setAppPref(VIEW_MODE_PREFS[page], v)}
            />
          </div>
        ))}
      </div>

      <PanelDivider />

      <ReleasesViewSection />
    </SettingsPanel>
  );
}
