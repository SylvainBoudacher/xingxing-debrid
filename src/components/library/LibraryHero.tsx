import { HeroFrame } from "@/components/library/HeroFrame";
import { LibraryHeroBackdrop } from "@/components/library/LibraryHeroBackdrop";
import { LibraryHeroInfo } from "@/components/library/LibraryHeroInfo";
import { LibraryHeroPick } from "@/components/library/LibraryHeroPick";
import type { LibraryCardControls } from "@/components/library/cardControls";
import type { HeroTarget } from "@/lib/libraryHero";
import { subjectKey } from "@/lib/libraryTitle";
import type { LibraryHeroState } from "@/lib/useLibraryHero";

interface LibraryHeroProps {
  hero: LibraryHeroState;
  active: HeroTarget;
  controls: LibraryCardControls;
  onOpen: (hash: string | null, groupId: number | null) => void;
  onCollapse: () => void;
  tmdbKey?: string;
}

/** Titre à reprendre (ou dernier ajout) en grand, sur toute la largeur. */
export function LibraryHero({
  hero,
  active,
  controls,
  onOpen,
  onCollapse,
  tmdbKey,
}: LibraryHeroProps) {
  const activeKey = subjectKey(active.subject);
  return (
    <HeroFrame
      label={active.kind === "resume" ? "Reprendre" : "Ajouté récemment"}
      backdrop={<LibraryHeroBackdrop key={activeKey} target={active} tmdbKey={tmdbKey} />}
      picks={
        hero.targets.length > 1 &&
        hero.targets.map((target) => {
          const key = subjectKey(target.subject);
          return (
            <LibraryHeroPick
              key={key}
              target={target}
              selected={key === activeKey}
              simple={controls.simple}
              onSelect={() => hero.select(key)}
              tmdbKey={tmdbKey}
            />
          );
        })
      }
      onCollapse={onCollapse}
    >
      <LibraryHeroInfo
        key={activeKey}
        target={active}
        controls={controls}
        onOpen={onOpen}
        tmdbKey={tmdbKey}
      />
    </HeroFrame>
  );
}
