# Claude Force ONE

**In English:** a 1600 mm aerobatic RC airplane to 3D print, neither printed nor flight-tested to date. See the [website](https://www.claudeforceone.com/en/), the [3D model](https://www.claudeforceone.com/en/3d-model.html) and the [assembly manual](https://www.claudeforceone.com/en/assembly-manual.html). The printing guide, the calibration kit guide (PDF) and the 3MF file names are in French.

Un avion RC de voltige de 1600 mm d'envergure, à imprimer en 3D.

**[Voir le site](https://www.claudeforceone.com/)** : démarche, chiffres, liste des pièces et notice d'assemblage animée.

![Vue 3D de l'avion](landing-page/src/assets/avion/iso.webp)

> **L'avion n'a été ni imprimé, ni testé en vol au 28 décembre 2026.** Les chiffres sont des estimations. Une personne qualifiée doit le vérifier avant le premier vol.

## Contenu

| Dossier | Contenu |
|---|---|
| [`3MF/`](3MF) | Fichiers à imprimer, classés par matière (PLA Aero, PETG, TPU), kit de calibration et préréglages Bambu Studio |
| [`instructions/`](instructions) | Manuel de montage en HTML, à [ouvrir en ligne](https://www.claudeforceone.com/manuel-de-montage.html) ou à télécharger pour le lire hors ligne |
| [`landing-page/`](landing-page) | Code du site (React, TypeScript, Vite, three.js) |

Avant d'imprimer, lire la [notice d'impression (PDF)](3MF/LIRE_EN_PREMIER_Notice_impression.pdf), puis régler le filament avec le [kit de calibration PLA Aero](3MF/0_Calibration_PLA_Aero) : quatre essais, environ 4 h et 32 g (estimations). Le même dossier contient quatre essais courts, un saumon et les joints d'aile, à réussir avant les grandes pièces.

## Site

Chaque push sur `main` teste le site puis le publie sur GitHub Pages. Pour le lancer en local, voir le [README du site](landing-page/README.md).

Projet personnel, non affilié à Anthropic.
