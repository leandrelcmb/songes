/**
 * Régénère songes_bestiaire.xlsx à partir des données de index.html.
 *
 * Le tableau MONSTRES de index.html est la source unique de vérité : ce script
 * l'extrait entre les marqueurs DEBUT/FIN DONNEES plutôt que d'en garder une
 * copie, pour que le fichier Excel ne puisse jamais diverger de l'app.
 *
 * Usage :  node build-xlsx.mjs
 */

import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';

/* ---------- Extraction des données depuis index.html ---------- */

const html = readFileSync('index.html', 'utf8');
const debut = html.indexOf('/* == DEBUT DONNEES == */');
const fin = html.indexOf('/* == FIN DONNEES == */');

if (debut === -1 || fin === -1) {
  console.error('Marqueurs de données introuvables dans index.html.');
  process.exit(1);
}

const code = html.slice(debut, fin);
const MONSTRES = new Function(`${code}; return MONSTRES;`)();

/* Les textes contiennent des entités HTML (lisibles dans le navigateur),
   qu'il faut convertir en vrais caractères pour Excel. */
const ENTITES = {
  '&minus;': '−', '&mdash;': '—', '&ndash;': '–',
  '&nbsp;': ' ', '&times;': '×', '&amp;': '&'
};
const propre = (t) =>
  String(t ?? '').replace(/&[a-z]+;/g, (e) => ENTITES[e] ?? e);

const LABELS = {
  boss: 'Boss de donjon',
  recherche: 'Avis de recherche',
  zone: 'Mob de zone',
  effet: 'Effet Songes'
};

/* Trois états distincts : un « non documenté » ne doit jamais être lu
   comme un « non ». */
const tri = (v) => (v === null ? 'Non documenté' : v ? 'Oui' : 'Non');

/* ---------- Construction du classeur ---------- */

const wb = new ExcelJS.Workbook();
wb.creator = 'Bestiaire des Songes';
wb.created = new Date();

const ws = wb.addWorksheet('Monstres Songes', {
  views: [{ state: 'frozen', ySplit: 4 }]
});

const FONT = 'Arial';
const entetes = [
  'Nom du monstre', 'Catégorie', 'Aberration', 'Élément', 'PV (hors Songes)',
  'Score /2040', 'Difficulté', 'Résistances',
  'OS', 'Détail OS', 'Invulnérabilité', 'Détail invulnérabilité',
  'Comment le délock', 'Piège à éviter', 'Conseils tactiques',
  'Mécaniques', 'Note', 'Source'
];

const BORDURE = {
  top:    { style: 'thin', color: { argb: 'FFCCCCCC' } },
  bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
  left:   { style: 'thin', color: { argb: 'FFCCCCCC' } },
  right:  { style: 'thin', color: { argb: 'FFCCCCCC' } }
};

const REMPLISSAGE_DIFF = {
  faible: 'FFD5F5E3',
  moyen:  'FFFCF3CF',
  fort:   'FFF5B7B1'
};

// Titre
ws.mergeCells('A1:R1');
ws.getCell('A1').value = 'Bestiaire du mode Songes (Puits des Songes Infinis) — Dofus';
ws.getCell('A1').font = { name: FONT, size: 16, bold: true, color: { argb: 'FF2E4053' } };

ws.mergeCells('A2:R2');
ws.getCell('A2').value =
  'Gardiens de donjon, Avis de recherche, mobs de zones haut niveau et effets de salle. ' +
  'Seuls les monstres ayant un effet notable, un risque d’OS ou une invulnérabilité sont listés. ' +
  'Les PV sont ceux du combat classique : en Songes ils sont re-scalés par palier. ' +
  'Le score /2040 est la note de difficulté du guide source. ' +
  '« Non documenté » signifie que l’information n’a pas été trouvée — ce n’est pas un « non ».';
ws.getCell('A2').font = { name: FONT, size: 10, italic: true, color: { argb: 'FF666666' } };

// En-têtes
const LIGNE_ENTETE = 4;
const ligneEntete = ws.getRow(LIGNE_ENTETE);
entetes.forEach((h, i) => {
  const c = ligneEntete.getCell(i + 1);
  c.value = h;
  c.font = { name: FONT, size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E4053' } };
  c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  c.border = BORDURE;
});
ligneEntete.height = 32;

// Lignes groupées par catégorie, puis par ordre alphabétique français
// à l'intérieur de chaque groupe (« Dantinéa » à D, pas après Z).
const ORDRE = ['boss', 'recherche', 'zone', 'effet'];
const alphabetique = new Intl.Collator('fr', {
  sensitivity: 'base',
  numeric: true,
  ignorePunctuation: true
});
const triees = [...MONSTRES].sort((a, b) =>
  (ORDRE.indexOf(a.categorie) - ORDRE.indexOf(b.categorie)) ||
  alphabetique.compare(a.nom, b.nom)
);

triees.forEach((m, idx) => {
  const ligne = ws.getRow(LIGNE_ENTETE + 1 + idx);
  const valeurs = [
    propre(m.nom),
    LABELS[m.categorie],
    m.aberration ? propre(m.aberration) : '',
    m.element ? propre(m.element) : '',
    m.pv ?? '',
    m.score ?? '',
    m.difficulte ?? 'non documentée',
    propre(m.resistances),
    tri(m.os),
    propre(m.osDetail),
    tri(m.invul),
    propre(m.invulDetail),
    propre(m.delock),
    propre(m.piege),
    // Une puce par conseil : bien plus lisible qu'un pavé dans une cellule
    (m.tactiques || []).map((t) => '• ' + propre(t)).join('\n'),
    propre(m.effets),
    propre(m.note),
    m.source
  ];

  const COL_SCORE = 6, COL_DIFF = 7, COL_OS = 9, COL_INVUL = 11, COL_PV = 5;

  valeurs.forEach((v, i) => {
    const col = i + 1;
    const c = ligne.getCell(col);
    c.value = v;
    c.font = { name: FONT, size: 10 };
    c.border = BORDURE;

    const centre = [4, COL_PV, COL_SCORE, COL_DIFF, COL_OS, COL_INVUL].includes(col);
    c.alignment = {
      vertical: 'top',
      horizontal: centre ? 'center' : 'left',
      wrapText: true
    };

    // Difficulté en code couleur
    if (col === COL_DIFF) {
      const argb = REMPLISSAGE_DIFF[m.difficulte];
      if (argb) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
      else c.font = { name: FONT, size: 10, italic: true, color: { argb: 'FF888888' } };
    }
    if ((col === COL_PV || col === COL_SCORE) && typeof v === 'number') c.numFmt = '#,##0';
    // « Non documenté » en gris italique, pour le distinguer d'un « Non »
    if ((col === COL_OS || col === COL_INVUL) && v === 'Non documenté') {
      c.font = { name: FONT, size: 10, italic: true, color: { argb: 'FF888888' } };
    }
  });
});

ws.columns = [
  { width: 28 }, { width: 18 }, { width: 24 }, { width: 16 }, { width: 15 },
  { width: 12 }, { width: 13 }, { width: 44 },
  { width: 15 }, { width: 46 }, { width: 16 }, { width: 42 },
  { width: 52 }, { width: 50 }, { width: 66 },
  { width: 62 }, { width: 40 }, { width: 30 }
];

// Filtre automatique sur les en-têtes, pratique pour trier dans Excel
ws.autoFilter = { from: { row: LIGNE_ENTETE, column: 1 }, to: { row: LIGNE_ENTETE, column: entetes.length } };

await wb.xlsx.writeFile('songes_bestiaire.xlsx');

const parCat = triees.reduce((a, m) => ((a[m.categorie] = (a[m.categorie] || 0) + 1), a), {});
console.log(`songes_bestiaire.xlsx généré — ${triees.length} monstres`);
console.log('  ' + ORDRE.map((c) => `${LABELS[c]} : ${parCat[c] || 0}`).join('\n  '));
