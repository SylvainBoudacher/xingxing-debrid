import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  BookOpen,
  Compass,
  FlaskConical,
  Home,
  KeyRound,
  LifeBuoy,
  Library,
  Magnet,
  Menu,
  Radar,
  TestTube,
  RefreshCw,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeMenuItem } from "@/components/ThemeMenuItem";
import { LibraryQuickButton } from "@/components/LibraryQuickButton";
import { toast } from "sonner";
import { LazyStore } from "@tauri-apps/plugin-store";
import { getApiKey } from "@/lib/apiKeys";
import { DevConfirmDialog, type DevAction } from "@/components/DevConfirmDialog";
import { getCachedLibrary } from "@/lib/library";
import { notifyRadarTest } from "@/lib/radar/devNotification";
import { unseenAlertCount } from "@/lib/radar/radarStore";
import { useRadar } from "@/lib/radar/useRadar";

export type Page =
  | "main"
  | "magnets"
  | "library"
  | "preferences"
  | "patchnotes"
  | "help"
  | "discover"
  | "radar"
  | "manga"
  | "mangalibrary"
  | "setup"
  | "nyaa"
  | "boatgame";

interface AppMenuProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onBack?: () => void;
  hasPendingUpdate: boolean;
  onShowPendingUpdate: () => void;
  // Dev-only props (MainPage)
  devMode?: boolean;
  onToggleDevMode?: () => void;
  onShowUpdatePreview?: () => void;
  onShowMangaWelcome?: () => void;
}

const store = new LazyStore("settings.json", { defaults: {}, autoSave: false });

export function AppMenu({
  currentPage,
  onNavigate,
  onBack,
  hasPendingUpdate,
  onShowPendingUpdate,
  devMode,
  onToggleDevMode,
  onShowUpdatePreview,
  onShowMangaWelcome,
}: AppMenuProps) {
  const isMain = currentPage === "main";
  const radarAlerts = unseenAlertCount(useRadar(), getCachedLibrary() ?? []);
  // La page Découverte est inutilisable sans clé TMDB : petit indicateur sur
  // l'entrée du menu pour prévenir avant de naviguer.
  const [tmdbKeyMissing, setTmdbKeyMissing] = useState(false);
  const [devConfirm, setDevConfirm] = useState<DevAction | null>(null);

  const runDevAction = async (action: DevAction) => {
    setDevConfirm(null);
    if (action === "reset-first-launch") {
      await store.set("setup_complete", false);
      await store.save();
      toast.success("Premier lancement réinitialisé");
      return;
    }
    await store.clear();
    await store.save();
    location.reload();
  };

  useEffect(() => {
    getApiKey("tmdb_api_key")
      .then((v) => setTmdbKeyMissing(!v))
      .catch(() => {});
  }, []);

  return (
    <div className="flex items-center gap-2">
      {currentPage !== "library" && !isMain && (
        <LibraryQuickButton onClick={() => onNavigate("library")} />
      )}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.93 }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-zinc-800/80 ring-1 ring-black/10 dark:ring-white/10 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-700/80 transition-colors"
          >
            <Menu className="h-4 w-4" />
          </motion.button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className={import.meta.env.DEV && isMain ? "w-56" : "w-44"}
        >
          {!isMain && onBack && (
            <DropdownMenuItem onClick={onBack}>
              <Home className="mr-2 h-4 w-4" />
              Accueil
            </DropdownMenuItem>
          )}
          {currentPage !== "discover" && (
            <DropdownMenuItem onClick={() => onNavigate("discover")}>
              <Compass className="mr-2 h-4 w-4" />
              Découverte
              {tmdbKeyMissing && (
                <KeyRound
                  className="ml-auto h-3 w-3 text-amber-500"
                  aria-label="Clé TMDB manquante"
                />
              )}
            </DropdownMenuItem>
          )}
          {currentPage !== "radar" && (
            <DropdownMenuItem onClick={() => onNavigate("radar")}>
              <Radar className="mr-2 h-4 w-4" />
              Radar
              {radarAlerts > 0 && (
                <span
                  className="ml-auto h-2 w-2 rounded-full bg-emerald-500"
                  aria-label={`${radarAlerts} alertes non vues`}
                />
              )}
            </DropdownMenuItem>
          )}
          {currentPage !== "magnets" && (
            <DropdownMenuItem onClick={() => onNavigate("magnets")}>
              <Magnet className="mr-2 h-4 w-4" />
              Magnets
            </DropdownMenuItem>
          )}
          {currentPage !== "library" && (
            <DropdownMenuItem onClick={() => onNavigate("library")}>
              <Library className="mr-2 h-4 w-4" />
              Ma bibliothèque
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <ThemeMenuItem />
          {currentPage !== "patchnotes" && (
            <DropdownMenuItem onClick={() => onNavigate("patchnotes")}>
              <ScrollText className="mr-2 h-4 w-4" />
              Patch notes
            </DropdownMenuItem>
          )}
          {currentPage !== "help" && (
            <DropdownMenuItem onClick={() => onNavigate("help")}>
              <LifeBuoy className="mr-2 h-4 w-4" />
              Aide
            </DropdownMenuItem>
          )}
          {currentPage !== "preferences" && (
            <DropdownMenuItem onClick={() => onNavigate("preferences")}>
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              Paramètres
            </DropdownMenuItem>
          )}
          {hasPendingUpdate && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onShowPendingUpdate}>
                <RefreshCw className="mr-2 h-4 w-4 text-green-500" />
                <span className="text-green-600 dark:text-green-400 font-medium">
                  Mise à jour disponible
                </span>
              </DropdownMenuItem>
            </>
          )}
          {import.meta.env.DEV && isMain && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Développeur
              </DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={devMode}
                onCheckedChange={onToggleDevMode}
                onSelect={(e) => e.preventDefault()}
              >
                <FlaskConical className="mr-2 h-4 w-4" />
                Mode développeur
              </DropdownMenuCheckboxItem>
              <AnimatePresence initial={false}>
                {devMode && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <DropdownMenuItem onClick={() => onNavigate("setup")}>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Voir la welcome page
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDevConfirm("reset-first-launch")}>
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Réinitialiser 1er lancement
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onShowMangaWelcome}>
                      <BookOpen className="mr-2 h-4 w-4" />
                      Revoir la modale Manga
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onShowUpdatePreview}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Apercu mise a jour
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onNavigate("nyaa")}>
                      <TestTube className="mr-2 h-4 w-4" />
                      Test nyaa.si
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        toast.success("Toast de succès");
                        toast.error("Toast d'erreur");
                      }}
                    >
                      <Bell className="mr-2 h-4 w-4" />
                      Tester les toasts
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => notifyRadarTest("full", () => onNavigate("radar"))}
                    >
                      <Radar className="mr-2 h-4 w-4" />
                      Tester l'alerte Radar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => notifyRadarTest("partial", () => onNavigate("radar"))}
                    >
                      <Radar className="mr-2 h-4 w-4" />
                      Tester la mi-alerte Radar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDevConfirm("clear-store")}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Vider le store
                    </DropdownMenuItem>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <DevConfirmDialog
        action={devConfirm}
        onCancel={() => setDevConfirm(null)}
        onConfirm={() => devConfirm && runDevAction(devConfirm)}
      />
    </div>
  );
}
