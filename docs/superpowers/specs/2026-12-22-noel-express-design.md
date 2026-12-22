# Noël express - design court

Statut : à valider. Référence visuelle : maquette `.superpowers/noel-2026/` (jetable, hors git).

## Intention

Une mise à jour de Noël visible et sans risque, publiable avant le 25 décembre 2026, greffée sur ce qui est déjà en ligne.

- **Objectifs** : mare en hiver, Canard Père Noël à réclamer, sélection de films de Noël.
- **Hors périmètre** : calendrier de cadeaux quotidiens, Potager, nouvelles espèces au Canardex, collisions avec les berges, système de saisons générique.
- **Échec si** : la recherche devient moins lisible, l'app rame, ou une progression du Canardex est modifiée.

## Saison

- Fenêtre : du 1er décembre au 5 janvier inclus, à la date locale, chaque année.
- Une fonction pure `isChristmasSeason(date)` dans `src/lib/christmas.ts`, évaluée au lancement. Tout ce qui est saisonnier passe par elle.
- Hors saison, la mare, Découverte et la roulette redeviennent exactement celles d'aujourd'hui.

## 1. La mare en hiver

- Ambiance « Féerique », neige normale : berges enneigées, plaques de glace, guirlande, sapin, bonhomme de neige, aurore en mode sombre.
- Les plaques remplacent les nénuphars et gardent leur physique ; il y en a 5 au lieu de 2.
- Un seul interrupteur « Décor de Noël » dans les paramètres de la piscine, actif par défaut, visible pendant la saison et quand la piscine est activée. Pas de réglage par élément.
- Le code du décor vit dans ses propres modules (berges, glace, neige, guirlande, sapin et bonhomme). `PixelPool.tsx` (2 263 lignes) ne reçoit que les points d'appel.
- Berges et glace de rive sont dessinées une fois dans un calque, reconstruit au redimensionnement ou au changement de thème.

## 2. Le Canard Père Noël

- Version A : costume rouge, ceinture, bonnet, barbe, halo doré, étoiles, trois cadeaux tirés à la corde. Échelle 1,35.
- Récompense du groupe « Cadeaux », seuil 0, comme MrCoinCoin. Ce n'est pas une espèce : les objectifs de Supernova et de Zeus ne bougent pas.
- Réclamable pendant la saison. Une fois pris, il est gardé pour toujours. Hors saison, la carte n'apparaît que s'il a été réclamé, et il ne compte plus dans la pastille « à réclamer ».
- La vignette du Canardex montre le halo et les étoiles, sans les cadeaux, faute de place.

## 3. Les films de Noël

- Source : mot-clé TMDB 207317 (« christmas »), au moins 200 votes, tri par popularité. Vérifié le 22/12/2026 : 273 films.
- Découverte : une source « Noël » à côté de « Mieux notés » et « Tendances », onglet Films uniquement. L'onglet s'ouvre toujours sur « Mieux notés ».
- Roulette : un quatrième vivier « Films de Noël », exclusif des genres comme les deux classements.
- Les deux n'apparaissent que pendant la saison, même si le décor est coupé.
- Limite : le mot-clé est posé par la communauté TMDB. « Piège de cristal » y est, quelques intrus sont possibles.

## Approches

1. **Modules de décor à part, appelés par la mare (retenue).** Rendu dans le bon ordre : glace sous les canards, neige dessus. Peu de lignes ajoutées à `PixelPool.tsx`.
2. Second canvas transparent par-dessus la mare. Aucun changement dans `PixelPool`, mais la glace passerait devant les canards et il y aurait deux boucles d'animation.
3. Thèmes de mare génériques (été, hiver...). Plus propre s'il y a d'autres saisons, trop long pour trois jours.

## Vérifications

- Tests : bornes de la saison (30/11, 01/12, 31/12, 05/01, 06/01), disponibilité du cadeau en et hors saison, compteurs du catalogue de récompenses (7 à 8), effet du canard à l'échelle de sa vignette, vivier de Noël.
- `bunx tsc --noEmit`, `bun run lint`, `bun run test`.
- Aperçu navigateur : clair, sombre, petite fenêtre, décor coupé, hors saison.
- App native : fluidité à 30 et 60 fps avec 15 canards. Si l'aurore coûte trop cher, elle est simplifiée ou retirée.

## Publication

Version 1.8.0, avec les changements déjà en attente sur `dev`, qui sont à tester aussi. Notes de version et patch note à écrire avant le commit de release. Le tag est poussé par l'utilisateur.

## Choix faits sans retour explicite de l'utilisateur

Ambiance Féerique et neige normale, fenêtre du 1er décembre au 5 janvier, cadeau à réclamer avant le 5 janvier inclus, films sous forme de source plutôt que de rangée (la page Découverte n'a pas de rangées), numéro 1.8.0.
