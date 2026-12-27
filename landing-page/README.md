# Claude Force ONE

Page de présentation d'un avion RC de voltige de 1600 mm à imprimer en 3D : démarche, chiffres, fabrication, liste des pièces et notice d'assemblage.
React, TypeScript et Vite. three.js pour l'accueil, chargé à part.

L'avion n'a été ni imprimé, ni testé en vol. Les chiffres sont des estimations.

## Commandes

```sh
npm install
npm run dev              # serveur local
npm run lint             # oxlint, sans avertissement toléré
npm test                 # compare la page au JSON d'origine, mot pour mot
npm run build            # site statique dans dist/
npm run build:autonome   # un seul fichier HTML dans dist-autonome/, lisible hors ligne
npm run notice           # regénère src/data/notice.json depuis source/
npm run manuel -- m.html # extrait les pièces 3D du manuel de montage
npm run modele           # regénère src/assets/modele/avion.bin depuis source/
```

## Organisation

- `source/notice_build_it.json` : export du modèle 3D, à remplacer quand la notice change, puis `npm run notice`.
- `src/data/` : tout le contenu. `notice.json` est généré, le reste s'édite à la main.
- `src/sections/` : une section de la page par fichier.
- `src/atelier/` : les animations de la notice. `lecteur.ts` joue `gestes.json` (poses, issu de la source) sur `pieces.json`, avec les points de vue de `vues.ts`.
- `src/scene/` : le film d'accueil en 3D. Durées, vues et lumières sont en tête de `revelation.ts`.
- `src/components/`, `src/hooks/`, `src/lib/` : briques communes.
- `src/assets/` : vues du modèle détourées, stickers découpés dans les planches SVG, polices.

Le défilement démonte l'avion : la scène reste collée pendant la hauteur de `.course` (`src/styles/sections.css`).
L'accueil passe à l'image fixe sans WebGL, ou si le visiteur demande moins d'animations. Le film ne se joue pas quand on arrive par un lien vers une section.

## Version anglaise

Le français est la langue d'origine. Dans le code, chaque texte affiché passe par `t('texte français')`, et `src/langue/en.json` donne sa traduction.
Un texte modifié en français doit l'être aussi comme clé dans `en.json` : `npm test` cite ceux qui manquent.
Le manuel anglais est tiré du manuel français à la publication, avec le même dictionnaire et `src/langue/manuel-en.json` pour l'habillage de la page.
La version en un seul fichier (`build:autonome`) n'existe qu'en français.

## Notes de version

Chaque mise à jour de l'avion, de la documentation ou du site ajoute son entrée datée en tête de `src/data/versions.ts`, dans la même pull request.
`aReimprimer` signale les pièces déjà publiées qui ont changé.
Une seule entrée par jour, à la date de Paris : si le jour existe déjà, compléter sa liste `changements`.
Chaque titre et chaque texte est aussi une clé à traduire dans `src/langue/en.json`.

## Prix et stocks

1. Modifier les notes `buy` dans `source/notice_build_it.json`, puis `npm run notice`. Ne pas éditer `notice.json` à la main.
2. Reporter les mêmes notes dans le bloc `donnees` du manuel (`../instructions/`), et la date des prix dans son texte et dans `src/langue/manuel-en.json`.
3. Changer `datePrix` dans `src/data/achats.ts`.
4. Traduire les textes modifiés dans `src/langue/en.json`, et ajouter une note de version.

Avant de réimporter la notice ou le manuel depuis le modèle 3D, comparer les prix : garder ceux du site s'ils sont plus récents.

## À savoir

Un nouvel achat dans la source doit être rangé dans une boutique (`src/data/achats.ts`) : le test échoue sinon.
Les cases cochées vivent dans le `localStorage`, sous des clés `claude-force-one.*.v1`, avec un identifiant tiré du titre.

`base: './'` : le dossier `dist/` se pose tel quel à la racine d'un domaine ou dans un sous-dossier.

Polices Poppins et Graduate sous licence SIL OFL, licences dans `src/assets/polices/`.
Projet personnel, non affilié à Anthropic.
