# Noël express - plan d'implémentation

**Goal:** mare en hiver, Canard Père Noël et films de Noël, actifs du 1er décembre au 5 janvier inclus.

**Architecture:** la saison est une fonction pure ; le décor vit dans `src/components/winter/` et `PixelPool` n'appelle que trois points d'entrée. Le canard passe par le catalogue de récompenses existant, les films par les sources existantes de Découverte et de la roulette.

**Tech Stack:** TypeScript, canvas 2D, React 19, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-22-noel-express-design.md`. Exécution : directe, dans la session.

## Global Constraints

- Textes affichés en français accentué, pas de tiret cadratin.
- Hors saison : comportement identique à la 1.7.8.
- Le canard n'est pas une espèce (`isRewardEffect` doit le reconnaître).
- Aucun commit ni tag sans demande de l'utilisateur.

## Review Focus

- Décor coupé puis rallumé en cours d'usage : la mare suit tout de suite, sans plaque de glace fantôme.
- Canard réclamé puis saison terminée : carte et canard toujours là, pas de pastille « à réclamer ».
- Source « Noël » active puis passage à Séries ou Animations : retour à « Mieux notés ».
- Très grande fenêtre : nombre de flocons plafonné.
- Vignette du Canardex : effet proportionnel à la taille.

### Task 1: saison et réglage

- Create `src/lib/christmas.ts` : `isChristmasSeason(date: Date): boolean`, `CHRISTMAS: boolean` (évalué au lancement). Test `christmas.test.ts` : 30/11 non, 01/12 oui, 31/12 oui, 05/01 oui, 06/01 non.
- Modify `appPrefs.ts` : `christmasDecor: boolean`, défaut `true`, clé `christmas_decor`.
- Modify `SummerPanel.tsx` : interrupteur « Décor de Noël » si `CHRISTMAS && summerEnabled`.

### Task 2: décor de la mare

- Create `src/components/winter/` : `lights.ts`, `banks.ts`, `aurora.ts`, `floe.ts`, `props.ts`, `garland.ts`, `snow.ts`, `winterPool.ts`.
- `winterPool.ts` produit `winterActive()`, `drawWinterUnder()`, `drawWinterProps()`, `drawWinterOver()`.
- Modify `lilyPad.ts` : `activePads(pads, winter)` rend 2 nénuphars ou 5 plaques. Test des deux cas.
- `snow.ts` : `flakeCount(w, h)` plafonné à 320, testé.

### Task 3: Canard Père Noël

- Create `santaDuck.ts` (dessin du sprite), `santaEffect.ts` (`drawSantaHalo`, `drawSantaStars`, `drawSantaGifts`).
- Modify `duckTypes.ts`, `duckAccessories.ts`, `duckRewards.ts` (`christmasOnly`, `isRewardOffered(r, season)`), `duckRewardStatus.ts`, `DuckDex.tsx`, `DuckRewardPreview.tsx`, `PixelPool.tsx`.
- Tests : catalogue à 8, `isRewardOffered`, effet à l'échelle.

### Task 4: films de Noël

- Modify `services/tmdb.ts` : `CHRISTMAS_KEYWORD_ID = 207317`, `tmdbKeys.christmas(page)`, `discoverChristmas(page, apiKey)`.
- Modify `useDiscoverFeed.ts` : source `christmas`, `feedsFor(type, season)`.
- Modify `rouletteSource.ts`, `rouletteVivier.ts`, `RouletteSourcePicker.tsx` : vivier `christmas`.
- Tests : `feedsFor` en et hors saison, `genresApply("christmas")` faux.

### Task 5: vérification

- `bunx tsc --noEmit`, `bun run lint`, `bun run test`.
- Aperçu : clair, sombre, décor coupé, hors saison, Canardex, Découverte, roulette.
