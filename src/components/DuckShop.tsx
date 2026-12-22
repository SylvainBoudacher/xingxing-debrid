import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ListFilter, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getSavedDucks,
  removeSavedDuck,
  renameSavedDuck,
  reserveDucks,
  setDuckReserved,
  upsertSavedDuck,
  type SavedDuck,
} from "@/lib/savedDucks";
import { getMaxDucks, getSaveToReserve, setSaveToReserve } from "@/lib/duckPrefs";
import { recordDiscovery } from "@/lib/duckDex";
import { refreshClaimableRewards } from "@/lib/duckRewardStatus";
import { familyRewardAt } from "@/lib/duckRewards";
import { getRarity, type Rarity } from "./duckRandom";
import { isChristmasDuck } from "./christmas/christmasDucks";
import { SPECIES_BY_ID, speciesOf } from "./duckSpecies";
import { DuckCaptureCard } from "./DuckCaptureCard";
import { DuckShopRow } from "./DuckShopRow";
import { stackDucks } from "./duckStacks";
import {
  injectDuck,
  isOverShopIcon,
  onDuckDrop,
  onDucksReserved,
  onShopOpen,
  poolSize,
  releaseDuck,
  removeDuck,
  type DroppedDuck,
} from "./duckShopBridge";

// Saved ducks are injected into the pool only once per app launch, even if this
// component remounts (e.g. summer toggled off then on).
let injectedOnce = false;

type Filter = "all" | "water" | "reserve";
const FILTER_LABELS: Record<Filter, string> = {
  all: "Tous",
  water: "À l'eau",
  reserve: "En réserve",
};

type Sort = "default" | "rarity" | "alpha";
const RARITY_ORDER: Record<Rarity, number> = {
  god: 0,
  mythic: 1,
  legendary: 2,
  rare: 3,
  uncommon: 4,
  common: 5,
};

export function DuckShop() {
  const [saved, setSaved] = useState<SavedDuck[]>([]);
  const [open, setOpen] = useState(false);
  const [dropped, setDropped] = useState<DroppedDuck | null>(null);
  const [name, setName] = useState("");
  const [toReserve, setToReserve] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("default");
  const [pendingRelease, setPendingRelease] = useState<SavedDuck | null>(null);
  const [grouped, setGrouped] = useState(false);
  const [openStacks, setOpenStacks] = useState<string[]>([]);

  // keep a ref so the event handlers always see the current dropped duck
  const droppedRef = useRef<DroppedDuck | null>(null);
  useEffect(() => {
    droppedRef.current = dropped;
  }, [dropped]);

  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [scroll, setScroll] = useState({ up: false, down: false });

  function updateScroll() {
    const el = listRef.current;
    if (!el) return;
    const up = el.scrollTop > 4;
    const down = el.scrollTop + el.clientHeight < el.scrollHeight - 4;
    setScroll((s) => (s.up === up && s.down === down ? s : { up, down }));
  }
  useEffect(updateScroll, [saved, open, query, filter, grouped, openStacks]);

  useEffect(() => {
    (async () => {
      setToReserve(await getSaveToReserve());
      let list = await getSavedDucks();
      if (!injectedOnce) {
        injectedOnce = true;
        const max = await getMaxDucks();
        const inWater = list.filter((d) => !d.reserved);
        if (inWater.length > max) {
          const overflow = inWater.slice(max).map((d) => d.id);
          list = await reserveDucks(overflow);
          toast.info(
            `${overflow.length} canard${overflow.length > 1 ? "s" : ""} mis en réserve (limite d'affichage : ${max})`,
          );
        }
        for (const d of list)
          if (!d.reserved)
            injectDuck({ id: d.id, name: d.name, variant: d.variant, scale: d.scale });
      }
      setSaved(list);
    })();
  }, []);

  useEffect(() => {
    onDuckDrop((d) => {
      droppedRef.current?.release(); // free a previously held duck, if any
      setDropped(d);
      setName(d.name || SPECIES_BY_ID.get(speciesOf(d.variant))?.name || "");
      setOpen(true);
    });
    onShopOpen(() => setOpen((prev) => !prev)); // toggle the collection panel
    onDucksReserved((ids) => {
      reserveDucks(ids).then((list) => {
        setSaved(list);
        toast.info(
          `${ids.length} canard${ids.length > 1 ? "s" : ""} mis en réserve (limite abaissée)`,
        );
      });
    });
    return () => {
      onDuckDrop(null);
      onShopOpen(null);
      onDucksReserved(null);
    };
  }, []);

  // Close when clicking anywhere outside the panel. Clicks on the canvas shop
  // icon are ignored here so the icon keeps owning open/close.
  useEffect(() => {
    if (!open) return;
    function onDown(e: PointerEvent) {
      const t = e.target as HTMLElement;
      if (panelRef.current?.contains(t)) return;
      if (t.closest("[data-radix-popper-content-wrapper]")) return; // filter dropdown (portaled)
      if (document.querySelector("[role=alertdialog]")) return; // release confirmation open (portaled)
      if (isOverShopIcon(e.clientX, e.clientY)) return;
      close();
    }
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Close on Escape. Let portaled overlays (filter dropdown, release dialog)
  // consume the key first so Escape dismisses them before the whole panel.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (document.querySelector("[data-radix-popper-content-wrapper]")) return;
      if (document.querySelector("[role=alertdialog]")) return;
      e.preventDefault();
      close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    droppedRef.current?.release(); // the held duck swims again
    setDropped(null);
    setOpen(false);
    setEditingId(null);
  }

  async function save() {
    if (!dropped) return;
    const finalName = name.trim() || "Canard sans nom";
    const entry: SavedDuck = {
      id: dropped.id,
      name: finalName,
      variant: dropped.variant,
      scale: dropped.scale,
      savedAt: Date.now(),
      reserved: toReserve,
    };
    setSaved(await upsertSavedDuck(entry));
    const disc = await recordDiscovery(entry.variant);
    await refreshClaimableRewards();
    if (toReserve) {
      // le canard quitte le bassin : pas de markSaved, et on ferme le bloc de
      // capture pour ne pas garder a l'ecran un canard qui ne nage plus
      removeDuck(dropped.id);
      setDropped(null);
      toast.success(`${finalName} a rejoint ta réserve`);
    } else {
      dropped.markSaved(finalName);
      setDropped({ ...dropped, saved: true, name: finalName });
      toast.success(`${finalName} a rejoint ta collection`);
    }
    if (disc.newSpecies && isChristmasDuck(entry.variant)) {
      toast.success(`Canard de Noël découvert : ${disc.species.name} !`, {
        description: "Il a rejoint la section Noël du Canardex.",
        duration: 6000,
      });
    } else if (disc.newSpecies) {
      const complete = disc.discoveredSpecies === disc.totalSpecies;
      toast.success(`Nouvelle espèce découverte : ${disc.species.name} !`, {
        description: complete
          ? "Canardex complet ! Ouvre le pokédex pour réclamer ta récompense."
          : `Canardex : ${disc.discoveredSpecies}/${disc.totalSpecies} espèces`,
        duration: 6000,
      });
    } else if (disc.newColor && disc.familyComplete) {
      const reward = familyRewardAt(disc.species.rarity, disc.familiesComplete);
      toast.success(`Famille complète : ${disc.species.name} !`, {
        description: reward
          ? `${reward.name} t'attend dans le pokédex.`
          : `${disc.familiesComplete} familles complètes dans cette rareté`,
        duration: 6000,
      });
    } else if (disc.newColor) {
      toast.info(`Nouvelle couleur pour ${disc.species.name}`, {
        description: `${disc.colorCount}/${disc.species.maxColors} couleurs collectionnées`,
      });
    }
    if (disc.newShiny) {
      const shinyComplete = disc.shinyCount === disc.totalSpecies;
      toast.success(`✦ Shiny collectionné : ${disc.species.name} !`, {
        description: shinyComplete
          ? "Collection shiny complète ! Le Dieu Canard t'attend dans le pokédex."
          : `Shiny : ${disc.shinyCount}/${disc.totalSpecies} espèces`,
        duration: 6000,
      });
    }
  }

  async function putInWater(d: SavedDuck) {
    const max = await getMaxDucks();
    if (poolSize() >= max) {
      toast.warning(
        `Le bassin est plein (${max} canards). Retire un canard de l'eau, ou augmente la limite dans les paramètres.`,
      );
      return;
    }
    setSaved(await setDuckReserved(d.id, false));
    injectDuck({ id: d.id, name: d.name, variant: d.variant, scale: d.scale });
    toast.success(`${d.name} repart nager`);
  }

  async function putInReserve(d: SavedDuck) {
    setSaved(await setDuckReserved(d.id, true));
    removeDuck(d.id);
    toast.success(`${d.name} est mis en réserve`);
  }

  async function remove(d: SavedDuck) {
    setSaved(await removeSavedDuck(d.id));
    releaseDuck(d.id);
    toast.success(`${d.name} a été relâché pour de bon`);
  }

  async function commitRename(id: string) {
    const n = editName.trim();
    if (n) setSaved(await renameSavedDuck(id, n));
    setEditingId(null);
  }

  const q = query.trim().toLowerCase();
  const visible = saved
    .filter((d) => {
      if (filter === "water" && d.reserved) return false;
      if (filter === "reserve" && !d.reserved) return false;
      return d.name.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sort === "rarity")
        return RARITY_ORDER[getRarity(a.variant)] - RARITY_ORDER[getRarity(b.variant)];
      if (sort === "alpha") return a.name.localeCompare(b.name, "fr");
      return 0;
    });

  const stacks = grouped ? stackDucks(visible) : visible.map((d) => ({ key: d.id, ducks: [d] }));

  function toggleStack(key: string) {
    setOpenStacks((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  function rowProps(d: SavedDuck) {
    return {
      duck: d,
      editing: editingId === d.id,
      editName,
      onEditNameChange: setEditName,
      onStartEdit: () => {
        setEditingId(d.id);
        setEditName(d.name);
      },
      onCommitRename: () => commitRename(d.id),
      onCancelEdit: () => setEditingId(null),
      onPutInWater: () => putInWater(d),
      onPutInReserve: () => putInReserve(d),
      onRelease: () => setPendingRelease(d),
    };
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          key="duck-shop"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed bottom-24 left-4 z-50 flex max-h-[80vh] w-80 flex-col overflow-hidden rounded-xl border border-border bg-background/95 shadow-2xl backdrop-blur"
        >
          <TooltipProvider delayDuration={200}>
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <h2 className="text-sm font-semibold">Le Coin des Canards</h2>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={close}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {dropped && (
              <DuckCaptureCard
                variant={dropped.variant}
                name={name}
                onNameChange={setName}
                saved={dropped.saved}
                toReserve={toReserve}
                onToReserveChange={(v) => {
                  setToReserve(v);
                  setSaveToReserve(v);
                }}
                onSave={save}
              />
            )}

            <div className="px-2 py-2">
              <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">
                Ma collection ({saved.length}) · {saved.filter((d) => !d.reserved).length} à l'eau
              </p>
              {saved.length > 0 && (
                <div className="mb-1.5 flex items-center gap-1.5 px-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Rechercher un canard"
                      className="h-8 pl-8"
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 shrink-0 gap-1.5 px-2.5">
                        <ListFilter className="h-3.5 w-3.5" />
                        <span className="text-xs">{FILTER_LABELS[filter]}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuRadioGroup
                        value={filter}
                        onValueChange={(v) => setFilter(v as Filter)}
                      >
                        <DropdownMenuRadioItem value="all">Tous</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="water">À l'eau</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="reserve">En réserve</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuCheckboxItem
                        checked={grouped}
                        onCheckedChange={(v) => setGrouped(Boolean(v))}
                      >
                        Empiler les doublons
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuRadioGroup
                        value={sort}
                        onValueChange={(v) => setSort(v as Sort)}
                      >
                        <DropdownMenuRadioItem value="default">
                          Ordre par défaut
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="alpha">Par nom (A-Z)</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="rarity">Par rareté</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
              {saved.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                  Dépose un canard ici pour le sauvegarder.
                </p>
              ) : visible.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                  Aucun canard ne correspond.
                </p>
              ) : (
                // ~7.5 ducks visible (row ≈ 52px + 4px gap) so the next one peeks,
                // plus a fade mask top/bottom that signals there's more to scroll
                <ul
                  ref={listRef}
                  onScroll={updateScroll}
                  className="flex max-h-[418px] flex-col gap-1 overflow-y-auto"
                  style={{
                    maskImage: `linear-gradient(to bottom, ${scroll.up ? "transparent" : "black"}, black 24px, black calc(100% - 24px), ${scroll.down ? "transparent" : "black"})`,
                    WebkitMaskImage: `linear-gradient(to bottom, ${scroll.up ? "transparent" : "black"}, black 24px, black calc(100% - 24px), ${scroll.down ? "transparent" : "black"})`,
                  }}
                >
                  {stacks.map((stack) => {
                    const [lead, ...rest] = stack.ducks;
                    const expanded = openStacks.includes(stack.key);
                    return (
                      <Fragment key={stack.key}>
                        <DuckShopRow
                          {...rowProps(lead)}
                          stackCount={stack.ducks.length}
                          stackOpen={expanded}
                          onToggleStack={() => toggleStack(stack.key)}
                        />
                        {expanded &&
                          rest.map((d) => <DuckShopRow key={d.id} {...rowProps(d)} nested />)}
                      </Fragment>
                    );
                  })}
                </ul>
              )}
            </div>
          </TooltipProvider>
        </motion.div>
      )}

      <AlertDialog
        open={pendingRelease !== null}
        onOpenChange={(o) => !o && setPendingRelease(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Relacher {pendingRelease?.name} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Ce canard quittera ta collection pour de bon. Cette action est irreversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingRelease) remove(pendingRelease);
                setPendingRelease(null);
              }}
            >
              Relacher
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AnimatePresence>
  );
}
