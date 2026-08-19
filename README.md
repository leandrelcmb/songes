# Bestiaire des Songes

Petite web app locale pour retrouver en deux secondes ce que fait un monstre du
mode **Songes** de Dofus (Puits des Songes Infinis) — et surtout s'il peut vous
tuer en un coup, s'il est invulnérable, et s'il y a un piège à éviter.

75 monstres : les Gardiens de donjon (dont les 16 Aberrations officielles), les
24 Avis de recherche, les mobs de zones haut niveau, et les effets de salle
rattachés à un monstre.

Chaque fiche donne, dans l'ordre de lecture utile en combat : le piège à éviter,
le risque d'OS, l'invulnérabilité, **comment la délock**, les **conseils
tactiques**, les résistances élémentaires et les mécaniques détaillées.

## Ouvrir l'app

Double-cliquez sur **`index.html`** : ça marche tout de suite, hors-ligne, sans
rien installer.

## L'installer sur le téléphone

⚠️ **Une page ouverte en `file://` n'est pas installable.** Les navigateurs
exigent que l'app soit servie en `https://` (ou `http://localhost`) pour
proposer l'installation. Il faut donc l'héberger quelque part.

Le projet est déployé sur **Vercel**, connecté au dépôt
[leandrelcmb/songes](https://github.com/leandrelcmb/songes) : chaque `git push`
sur `main` redéploie tout seul.

Ouvrez ensuite l'URL de production sur le téléphone :

- **Android / Chrome** : un bandeau « Installer » apparaît en bas de l'app. Sinon,
  menu ⋮ → « Installer l'application ».
- **iPhone / Safari** : bouton Partager → « Sur l'écran d'accueil ». iOS ne
  propose pas de bandeau automatique, c'est normal.

Une fois installée, elle s'ouvre en plein écran, sans barre d'adresse, et
fonctionne **entièrement hors-ligne** grâce au service worker.

Pour tester sans héberger, servez le dossier en local et ouvrez-le depuis le
téléphone sur le même Wi-Fi (l'installation ne sera pas proposée, mais l'app
fonctionnera) :

```bash
npx serve . -l 5175
```

## S'en servir pendant une partie

Pensée pour le pouce, à une main :

- **Tout est classé par ordre alphabétique**, y compris une fois filtré : on peut
  donc simplement faire défiler jusqu'au nom cherché. Le tri suit les règles
  françaises, donc « Dantinéa » se range à D et « Père Ver » à P, pas après Z.
- **La barre de recherche reste collée en haut** — jamais besoin de remonter la
  page pour chercher.
- **Les filtres défilent horizontalement**, pour ne pas manger l'écran.
- **La fiche monte du bas** comme une feuille native. On la referme d'un glissé
  vers le bas, d'un appui sur le fond, ou avec le **bouton Retour** du téléphone.
- Toutes les cibles tactiles font au moins 38 px.

La recherche ignore les accents (`dantinea` trouve « Dantinéa ») et cherche aussi
dans les mécaniques, les pièges, les conseils **et vos propres notes**. Trois
usages pratiques : tapez `poussée` si vous ne vous rappelez plus du nom mais de
l'effet, `pandawa` pour voir les 5 combats où la classe est recommandée, ou un
mot de vos notes pour retrouver ce que vous aviez écrit.

## Vos propres notes

Chaque fiche s'ouvre sur un bloc **« Ma note »** : votre synthèse passe avant la
théorie générale, parce que ce que vous avez vécu avec votre classe vaut mieux
qu'un guide générique.

- Tapez sur *« Ajouter ma note »* en haut de la fiche, écrivez, c'est **enregistré
  tout seul**. Rien n'est perdu même si vous refermez la fiche aussitôt.
- Les monstres annotés portent un **badge plume bleu** sur leur carte.
- Le filtre **Mes notes** ne montre que ceux que vous avez annotés.

⚠️ **Les notes ne vivent que sur cet appareil.** Aucun serveur : elles restent
privées, mais vider les données du navigateur ou désinstaller l'app les efface.
Utilisez donc **Exporter** de temps en temps (en bas de la page) : ça produit un
fichier `.json` que **Importer** relit sur un autre téléphone ou après une
réinstallation. À l'import, les notes portant sur un monstre inconnu sont
ignorées, et vous êtes prévenu du nombre de notes qui seront remplacées.

**Le plus important : les badges sont visibles sur les cartes, sans cliquer.**

| Badge | Signification |
|---|---|
| ☠ crâne rouge | Peut tuer un personnage en un coup |
| 🛡 bouclier bleu | A une invulnérabilité ou un bouclier |
| 🔑 clé verte | On sait comment le délock |
| ⚠ triangle orange | A un piège contre-intuitif |
| ✎ plume bleue | Vous y avez écrit une note |

Le liseré coloré à gauche de chaque carte donne la difficulté : vert = faible,
ambre = moyen, rouge = fort, gris = non documentée.

Le filtre **Délock connu** isole les 8 monstres dont on sait exactement comment
retirer l'invulnérabilité — c'est ce qu'on cherche en urgence quand un boss
refuse de prendre des dégâts.

## Deux avertissements sur les données

- **Les PV affichés sont ceux du combat classique**, pas des Songes, où ils sont
  re-scalés par palier (jusqu'à 40 000–60 000 en profondeur). Ils servent de
  repère *relatif* entre monstres, pas de valeur absolue.
- **« Non documenté » n'est pas « non ».** Le champ est grisé et explicite :
  dans le doute, jouez prudemment. Aucune donnée n'a été inventée pour combler
  un trou.

Le **score /2040** affiché sur les Avis de recherche est la note de difficulté
du guide source. Il est plus fiable que l'appréciation faible/moyen/fort, qui en
est simplement dérivée (moins de 900 = faible, 900 à 1650 = moyen, au-delà =
fort).

Quelques fiches signalent une **contradiction dans la source elle-même** (le
tableau de résistances et le conseil tactique ne concordent pas). C'est indiqué
explicitement plutôt que tranché arbitrairement : vérifiez en combat.

## Modifier les données

Tout est dans **`index.html`**, dans le tableau `MONSTRES`, entre les commentaires
`== DEBUT DONNEES ==` et `== FIN DONNEES ==`.

Un monstre ressemble à ça :

```js
{
  nom: "Chevalier de Glace",
  categorie: "recherche",   // boss | recherche | zone | effet
  aberration: null,         // nom de l'Aberration si le gardien est adapté
  element: "Air / Eau",
  pv: 32000,                // null si inconnu
  score: 2040,              // note du guide source, sur 2040
  difficulte: "fort",       // faible | moyen | fort | null
  resistances: "…",
  os: true,                 // true | false | null  (null = non documenté)
  osDetail: "…",
  invul: true,
  invulDetail: "…",         // ce que c'est
  delock: "…",              // comment le lever
  piege: "…",               // chaîne vide s'il n'y en a pas
  tactiques: ["…", "…"],    // une puce par conseil
  effets: "…",
  note: "…",
  source: "https://…"
}
```

Les compteurs des filtres et le total se recalculent tout seuls : il n'y a rien
d'autre à mettre à jour.

⚠️ **Ne renommez pas un monstre à la légère** : vos notes lui sont rattachées par
son nom. Un renommage détache la note existante, qui sera ignorée au prochain
import. Si vous devez renommer, exportez d'abord, corrigez le nom dans le `.json`,
puis réimportez.

⚠️ **Ne supprimez pas les marqueurs `== DEBUT DONNEES ==` / `== FIN DONNEES ==`** :
le script Excel s'en sert pour retrouver le tableau.

## Régénérer le fichier Excel

`songes_bestiaire.xlsx` est produit à partir des données de `index.html`, pour
qu'il ne puisse jamais diverger de l'app. Après avoir modifié les données :

```bash
node build-xlsx.mjs
```

La première fois seulement, installez la dépendance :

```bash
npm install
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | L'app entière : données, style et logique. Suffit à elle seule pour consulter |
| `manifest.webmanifest` | Décrit l'app pour l'installation (nom, icônes, plein écran) |
| `sw.js` | Service worker : met l'app en cache pour le hors-ligne |
| `vercel.json` | Config de déploiement : sert le dossier tel quel, et empêche le CDN de mettre en cache `index.html`, `sw.js` et le manifest (sinon les mises à jour mettraient des heures à arriver sur les téléphones) |
| `icones/` | Icônes de l'écran d'accueil (192, 512, 180, et une version « maskable ») |
| `songes_bestiaire.xlsx` | Le même bestiaire en tableur : 75 lignes, 18 colonnes, groupées par catégorie puis par ordre alphabétique |
| `build-xlsx.mjs` | Régénère le .xlsx depuis `index.html` |
| `package.json` | Sert uniquement à `build-xlsx.mjs` (dépendance `exceljs`) |

⚠️ **Après avoir modifié `index.html`, incrémentez `VERSION` dans `sw.js`.**
Sans ça, les téléphones où l'app est déjà installée continueront de servir
l'ancienne version depuis leur cache.

## Sources

Les fiches des Avis de recherche viennent de
[dofuspourlesnoobs.com](https://www.dofuspourlesnoobs.com/avis-de-recherche.html)
— une page par monstre, avec sorts chiffrés, résistances, méthode de délock et
conseils tactiques. La liste des Aberrations vient de la page
[Songes Infinis](https://www.dofuspourlesnoobs.com/songes-infinis.html) du même
site. Chaque fiche affiche sa source quand il y en a une.

Huit gardiens (Reine des Voleurs, Klime, Krobes, Maître des Pantins, Olgoth,
Tal Kasha, Pounicheur, Kardorim) proviennent de retours de joueurs sur le forum
officiel et non de la table des Aberrations. Leur fiche le dit explicitement.

Les données correspondent à l'état du jeu au moment de la collecte : Ankama
rééquilibre régulièrement le mode, donc vérifiez en jeu si quelque chose vous
paraît décalé.
