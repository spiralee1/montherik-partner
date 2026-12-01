/**
 * MONTHERIK PARTNER — représentations des écrans de PharmaCaisse POS.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * CE QUE CES IMAGES SONT, ET CE QU'ELLES NE SONT PAS
 *
 * Ce sont des SCHÉMAS, dessinés à partir du code réel de l'application
 * (4.0.0) : les libellés sont ceux des écrans (`Total vendu aujourd'hui`,
 * `Péremption proche`, `Argent à récupérer`, `Suivi de stock`…), les couleurs
 * sont celles du thème (#0A1628, #1565C0, #2E7D32, #F9A825), et l'ordre des
 * éléments suit celui de l'interface.
 *
 * Ce ne sont PAS des captures d'écran. Les chiffres sont des exemples, les
 * positions sont approximatives, et aucun détail n'est garanti au pixel.
 * C'est pour cette raison que chaque image porte la mention « schéma » : on ne
 * fait pas passer une illustration pour une preuve.
 * ═══════════════════════════════════════════════════════════════════════════
 */

const NUIT = '#0A1628';
const NUIT2 = '#12233c';
const BLEU = '#1565C0';
const VERT = '#2E7D32';
const AMBRE = '#F9A825';
const ROUGE = '#D32F2F';
const FOND = '#F5F7FB';
const CARTE = '#FFFFFF';
const BORD = '#E5E7EB';
const GRIS = '#6B7280';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** cadre commun : bord de téléphone, barre d'état, retour */
function cadre(contenu, titre, { sombre = false } = {}) {
  return `<svg viewBox="0 0 375 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schéma de l’écran ${esc(titre)} de PharmaCaisse POS">
  <defs>
    <linearGradient id="ecran" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sombre ? NUIT2 : FOND}"/>
      <stop offset="1" stop-color="${sombre ? NUIT : FOND}"/>
    </linearGradient>
    <clipPath id="cadre"><rect x="0" y="0" width="375" height="720" rx="26"/></clipPath>
  </defs>
  <g clip-path="url(#cadre)">
    <rect width="375" height="720" fill="url(#ecran)"/>
    <!-- barre d'état -->
    <rect width="375" height="26" fill="${sombre ? 'rgba(255,255,255,.06)' : '#fff'}"/>
    <text x="16" y="18" font-family="system-ui,sans-serif" font-size="10" font-weight="700" fill="${sombre ? '#cfe0f5' : NUIT}">9:41</text>
    <text x="330" y="18" font-family="system-ui,sans-serif" font-size="9" fill="${sombre ? '#cfe0f5' : GRIS}">100 %</text>
    ${contenu}
  </g>
  <rect x="0.75" y="0.75" width="373.5" height="718.5" rx="25.5" fill="none" stroke="rgba(10,22,40,.28)" stroke-width="1.5"/>
</svg>`;
}

const t = (x, y, s, { taille = 12, poids = 400, couleur = NUIT, ancre = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-family="system-ui,-apple-system,sans-serif" font-size="${taille}" font-weight="${poids}" fill="${couleur}" text-anchor="${ancre}">${esc(s)}</text>`;

const boite = (x, y, w, h, { r = 10, fond = CARTE, bord = BORD, ep = 1 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fond}" ${bord ? `stroke="${bord}" stroke-width="${ep}"` : ''}/>`;

/* ── écran 1 : tableau de bord ─────────────────────────────────────────── */

export const MAQUETTE_TABLEAU = cadre(`
  ${boite(16, 38, 343, 56, { r: 12, fond: NUIT, bord: null })}
  ${t(30, 62, 'Tableau de bord', { taille: 15, poids: 750, couleur: '#fff' })}
  ${t(30, 80, 'Pharmacie du Centre · Kinshasa', { taille: 10, couleur: '#a8bad2' })}
  <circle cx="330" cy="66" r="13" fill="${VERT}"/>
  ${t(330, 70, 'PC', { taille: 9, poids: 700, couleur: '#fff', ancre: 'middle' })}

  <!-- indicateurs : les deux premiers, en vedette -->
  ${boite(16, 106, 165, 74)}
  ${t(30, 128, 'Total vendu aujourd’hui', { taille: 9.5, couleur: GRIS })}
  ${t(30, 156, '412 000 FC', { taille: 19, poids: 800, couleur: VERT })}
  ${t(30, 172, '38 ventes', { taille: 9, couleur: GRIS })}

  ${boite(194, 106, 165, 74)}
  ${t(208, 128, 'Gain net', { taille: 9.5, couleur: GRIS })}
  ${t(208, 156, '96 400 FC', { taille: 19, poids: 800, couleur: NUIT })}
  ${t(208, 172, 'après dépenses', { taille: 9, couleur: GRIS })}

  ${boite(16, 190, 165, 60)}
  ${t(30, 210, 'Argent à récupérer', { taille: 9.5, couleur: GRIS })}
  ${t(30, 234, '72 500 FC', { taille: 15, poids: 750, couleur: ROUGE })}

  ${boite(194, 190, 165, 60)}
  ${t(208, 210, 'Péremption proche', { taille: 9.5, couleur: GRIS })}
  ${t(208, 234, '6 produits', { taille: 15, poids: 750, couleur: AMBRE })}

  <!-- objectif du jour -->
  ${boite(16, 262, 343, 66)}
  ${t(30, 284, 'Objectif du jour', { taille: 11, poids: 700 })}
  ${t(345, 284, '68 %', { taille: 11, poids: 750, couleur: VERT, ancre: 'end' })}
  ${boite(30, 294, 315, 9, { r: 5, fond: '#E8EDF5', bord: null })}
  ${boite(30, 294, 214, 9, { r: 5, fond: VERT, bord: null })}
  ${t(30, 318, '412 000 / 600 000 FC', { taille: 9, couleur: GRIS })}

  <!-- actions rapides -->
  ${boite(16, 340, 108, 58, { r: 11, fond: '#EAF2FC', bord: null })}
  ${t(70, 366, 'Vendre', { taille: 11, poids: 700, couleur: BLEU, ancre: 'middle' })}
  ${t(70, 382, 'à la caisse', { taille: 8.5, couleur: GRIS, ancre: 'middle' })}
  ${boite(133, 340, 108, 58, { r: 11, fond: '#E6F5EE', bord: null })}
  ${t(187, 366, 'Ajouter', { taille: 11, poids: 700, couleur: VERT, ancre: 'middle' })}
  ${t(187, 382, 'une dépense', { taille: 8.5, couleur: GRIS, ancre: 'middle' })}
  ${boite(250, 340, 109, 58, { r: 11, fond: '#FDF4E3', bord: null })}
  ${t(304, 366, 'Gérer', { taille: 11, poids: 700, couleur: '#8a5c07', ancre: 'middle' })}
  ${t(304, 382, 'un crédit', { taille: 8.5, couleur: GRIS, ancre: 'middle' })}

  <!-- ventes récentes -->
  ${t(16, 424, 'Ventes récentes', { taille: 11.5, poids: 750 })}
  ${[0, 1, 2].map((i) => `
    ${boite(16, 436 + i * 52, 343, 44, { r: 10 })}
    ${boite(28, 446 + i * 52, 24, 24, { r: 7, fond: '#E8EDF5', bord: null })}
    ${t(64, 456 + i * 52, ['Paracétamol 500 mg ×2', 'Amoxicilline 250 mg', 'Vente diverse'][i], { taille: 10, poids: 640 })}
    ${t(64, 470 + i * 52, ['14:02 · Comptant', '13:47 · Crédit', '13:20 · Comptant'][i], { taille: 8.5, couleur: GRIS })}
    ${t(347, 462 + i * 52, ['8 500 FC', '12 000 FC', '4 200 FC'][i], { taille: 10.5, poids: 750, couleur: VERT, ancre: 'end' })}
  `).join('')}

  <!-- barre de navigation -->
  ${boite(0, 668, 375, 52, { r: 0, fond: '#fff', bord: null })}
  <line x1="0" y1="668" x2="375" y2="668" stroke="${BORD}"/>
  ${['Caisse', 'Stock', 'Clients', 'Réglages'].map((n, i) => `
    ${t(47 + i * 94, 696, n, { taille: 9.5, poids: i === 0 ? 750 : 500, couleur: i === 0 ? BLEU : GRIS, ancre: 'middle' })}
    <circle cx="${47 + i * 94}" cy="682" r="3" fill="${i === 0 ? BLEU : '#CBD5E1'}"/>
  `).join('')}
`, 'tableau de bord');

/* ── écran 2 : caisse ──────────────────────────────────────────────────── */

export const MAQUETTE_CAISSE = cadre(`
  ${boite(0, 26, 375, 58, { r: 0, fond: NUIT, bord: null })}
  ${t(20, 52, 'Caisse', { taille: 16, poids: 780, couleur: '#fff' })}
  ${t(20, 70, 'Prêt à vendre', { taille: 10, couleur: '#7ff0c0' })}
  ${boite(300, 42, 58, 26, { r: 13, fond: 'rgba(255,255,255,.12)', bord: null })}
  ${t(329, 59, 'Scanner', { taille: 9, poids: 640, couleur: '#fff', ancre: 'middle' })}

  ${boite(16, 96, 343, 44, { r: 11 })}
  ${t(30, 123, 'Rechercher un médicament…', { taille: 10.5, couleur: '#aab4c4' })}
  <circle cx="336" cy="118" r="10" fill="#EEF2F9"/>
  ${t(336, 122, '+', { taille: 12, poids: 750, couleur: GRIS, ancre: 'middle' })}

  <!-- lignes du panier -->
  ${[0, 1, 2].map((i) => `
    ${boite(16, 150 + i * 62, 343, 54, { r: 11 })}
    ${t(30, 171 + i * 62, ['Paracétamol 500 mg', 'Amoxicilline 250 mg', 'Sérum physiologique'][i], { taille: 10.5, poids: 660 })}
    ${t(30, 188 + i * 62, ['Boîte · 2 500 FC', 'Boîte · 6 000 FC', 'Flacon · 1 800 FC'][i], { taille: 8.5, couleur: GRIS })}
    ${boite(268, 160 + i * 62, 78, 26, { r: 8, fond: '#EEF2F9', bord: null })}
    ${t(284, 177 + i * 62, '−', { taille: 11, poids: 750, couleur: NUIT, ancre: 'middle' })}
    ${t(307, 177 + i * 62, ['2', '1', '1'][i], { taille: 10.5, poids: 700, ancre: 'middle' })}
    ${t(330, 177 + i * 62, '+', { taille: 11, poids: 750, couleur: NUIT, ancre: 'middle' })}
  `).join('')}

  <!-- total -->
  ${boite(16, 348, 343, 96, { r: 12, fond: NUIT, bord: null })}
  ${t(30, 372, 'Total à payer', { taille: 10, couleur: '#a8bad2' })}
  ${t(30, 400, '11 000 FC', { taille: 25, poids: 800, couleur: '#fff' })}
  ${t(345, 374, 'Comptant', { taille: 9.5, poids: 700, couleur: '#7ff0c0', ancre: 'end' })}
  ${boite(250, 384, 95, 24, { r: 12, fond: 'rgba(255,255,255,.14)', bord: null })}
  ${t(297, 400, 'Crédit', { taille: 9, poids: 640, couleur: '#fff', ancre: 'middle' })}
  ${t(30, 428, '2,00 USD au taux affiché', { taille: 9, couleur: '#a8bad2' })}

  <!-- moyen + bouton -->
  ${boite(16, 454, 343, 40, { r: 11 })}
  ${t(30, 479, 'Espèces · reçu 12 000 FC', { taille: 10, poids: 640 })}
  ${t(345, 479, 'Rendu 1 000 FC', { taille: 9.5, couleur: GRIS, ancre: 'end' })}

  ${boite(16, 506, 343, 52, { r: 13, fond: VERT, bord: null })}
  ${t(187, 538, 'Encaisser', { taille: 14, poids: 780, couleur: '#fff', ancre: 'middle' })}

  ${t(187, 582, 'Cataloguer sur place', { taille: 10, poids: 640, couleur: BLEU, ancre: 'middle' })}
  ${t(187, 600, 'photo, nom, prix, péremption', { taille: 8.5, couleur: GRIS, ancre: 'middle' })}

  ${boite(0, 668, 375, 52, { r: 0, fond: '#fff', bord: null })}
  <line x1="0" y1="668" x2="375" y2="668" stroke="${BORD}"/>
  ${['Caisse', 'Stock', 'Clients', 'Réglages'].map((n, i) => `
    ${t(47 + i * 94, 696, n, { taille: 9.5, poids: i === 0 ? 750 : 500, couleur: i === 0 ? BLEU : GRIS, ancre: 'middle' })}
    <circle cx="${47 + i * 94}" cy="682" r="3" fill="${i === 0 ? BLEU : '#CBD5E1'}"/>
  `).join('')}
`, 'caisse');

/* ── écran 3 : stock et péremptions ────────────────────────────────────── */

export const MAQUETTE_STOCK = cadre(`
  ${boite(0, 26, 375, 58, { r: 0, fond: '#fff', bord: null })}
  ${t(20, 54, 'Suivi de stock', { taille: 16, poids: 780 })}
  ${t(20, 72, 'Vue d’ensemble du stock', { taille: 10, couleur: GRIS })}
  ${boite(276, 40, 82, 28, { r: 14, fond: '#E6F5EE', bord: null })}
  ${t(317, 58, '+ Arrivage', { taille: 9, poids: 700, couleur: VERT, ancre: 'middle' })}

  <!-- alerte péremption -->
  ${boite(16, 96, 343, 52, { r: 11, fond: '#FDF4E3', bord: '#F0DCB4' })}
  <circle cx="38" cy="122" r="11" fill="${AMBRE}"/>
  ${t(38, 126, '!', { taille: 12, poids: 800, couleur: '#fff', ancre: 'middle' })}
  ${t(58, 118, '6 produits arrivent à péremption', { taille: 10.5, poids: 700, couleur: '#6d4708' })}
  ${t(58, 133, 'dans les 90 jours — à écouler en priorité', { taille: 8.5, couleur: '#8a6516' })}

  <!-- recherche -->
  ${boite(16, 160, 343, 38, { r: 10 })}
  ${t(30, 184, 'Rechercher ou scanner…', { taille: 10, couleur: '#aab4c4' })}

  <!-- liste de produits -->
  ${[0, 1, 2, 3].map((i) => {
    const noms = ['Paracétamol 500 mg', 'Amoxicilline 250 mg', 'Artéméther-Luméfantrine', 'Sérum physiologique'];
    const qte = ['142 boîtes', '38 boîtes', '9 boîtes', '76 flacons'];
    const prix = ['2 500 FC', '6 000 FC', '14 500 FC', '1 800 FC'];
    const alerte = [false, false, true, false][i];
    return `
    ${boite(16, 208 + i * 66, 343, 58, { r: 11 })}
    ${boite(28, 220 + i * 66, 34, 34, { r: 8, fond: alerte ? '#FDF4E3' : '#EEF2F9', bord: null })}
    ${t(45, 241 + i * 66, noms[i][0], { taille: 13, poids: 750, couleur: alerte ? '#8a5c07' : GRIS, ancre: 'middle' })}
    ${t(72, 232 + i * 66, noms[i], { taille: 10, poids: 660 })}
    ${t(72, 247 + i * 66, qte[i], { taille: 8.5, couleur: alerte ? '#8a5c07' : GRIS })}
    ${t(347, 238 + i * 66, prix[i], { taille: 10.5, poids: 750, couleur: VERT, ancre: 'end' })}
    ${alerte ? `<rect x="270" y="${250 + i * 66}" width="77" height="14" rx="7" fill="${AMBRE}"/>${t(308, 261 + i * 66, 'péremption', { taille: 7.5, poids: 750, couleur: '#fff', ancre: 'middle' })}` : ''}
  `}).join('')}

  <!-- total stock -->
  ${boite(16, 480, 343, 62, { r: 12, fond: NUIT, bord: null })}
  ${t(30, 504, 'Valeur du stock', { taille: 9.5, couleur: '#a8bad2' })}
  ${t(30, 528, '2 845 000 FC', { taille: 19, poids: 800, couleur: '#fff' })}
  ${t(345, 528, '265 références', { taille: 9, couleur: '#a8bad2', ancre: 'end' })}

  ${boite(0, 668, 375, 52, { r: 0, fond: '#fff', bord: null })}
  <line x1="0" y1="668" x2="375" y2="668" stroke="${BORD}"/>
  ${['Caisse', 'Stock', 'Clients', 'Réglages'].map((n, i) => `
    ${t(47 + i * 94, 696, n, { taille: 9.5, poids: i === 1 ? 750 : 500, couleur: i === 1 ? BLEU : GRIS, ancre: 'middle' })}
    <circle cx="${47 + i * 94}" cy="682" r="3" fill="${i === 1 ? BLEU : '#CBD5E1'}"/>
  `).join('')}
`, 'stock');

/* ── écran 4 : deux devises ────────────────────────────────────────────── */

export const MAQUETTE_DEVISES = cadre(`
  ${boite(0, 26, 375, 58, { r: 0, fond: '#fff', bord: null })}
  ${t(20, 54, 'Réglages', { taille: 16, poids: 780 })}
  ${t(20, 72, 'Devises, taux de change & objectifs', { taille: 9.5, couleur: GRIS })}

  ${t(20, 108, 'Devise principale', { taille: 9.5, poids: 750, couleur: GRIS })}
  ${boite(16, 116, 343, 44, { r: 11 })}
  ${t(30, 143, 'Franc congolais', { taille: 11, poids: 660 })}
  ${t(345, 143, 'CDF', { taille: 11, poids: 750, couleur: VERT, ancre: 'end' })}

  ${t(20, 186, 'Devise secondaire (facultative)', { taille: 9.5, poids: 750, couleur: GRIS })}
  ${boite(16, 194, 343, 44, { r: 11 })}
  ${t(30, 221, 'Dollar américain', { taille: 11, poids: 660 })}
  ${t(345, 221, 'USD', { taille: 11, poids: 750, couleur: VERT, ancre: 'end' })}

  ${boite(16, 250, 343, 86, { r: 12, fond: '#EAF2FC', bord: '#C3DAF6' })}
  ${t(30, 274, 'Taux de change', { taille: 10, poids: 750, couleur: '#143d75' })}
  ${t(30, 302, '1 USD = 2 800 CDF', { taille: 17, poids: 800, couleur: BLEU })}
  ${t(30, 320, 'les deux devises restent affichées côte à côte', { taille: 8.5, couleur: '#3a5f96' })}

  ${t(20, 366, 'Objectifs', { taille: 9.5, poids: 750, couleur: GRIS })}
  ${boite(16, 374, 165, 56, { r: 11 })}
  ${t(30, 394, 'Objectif du jour', { taille: 9.5, couleur: GRIS })}
  ${t(30, 416, '600 000 FC', { taille: 13, poids: 750 })}
  ${boite(194, 374, 165, 56, { r: 11 })}
  ${t(208, 394, 'Objectif du mois', { taille: 9.5, couleur: GRIS })}
  ${t(208, 416, '12 000 000 FC', { taille: 13, poids: 750 })}

  ${t(20, 462, 'Aucune devise n’est imposée :', { taille: 10, poids: 700 })}
  ${t(20, 479, 'l’application démarre sans choix présélectionné.', { taille: 9.5, couleur: GRIS })}
  ${t(20, 496, 'Deux devises au maximum.', { taille: 9.5, couleur: GRIS })}

  ${boite(16, 516, 343, 46, { r: 11, fond: '#fff' })}
  ${t(30, 544, 'Enregistrer', { taille: 11, poids: 750, couleur: VERT, ancre: 'middle' })}

  ${boite(0, 668, 375, 52, { r: 0, fond: '#fff', bord: null })}
  <line x1="0" y1="668" x2="375" y2="668" stroke="${BORD}"/>
  ${['Caisse', 'Stock', 'Clients', 'Réglages'].map((n, i) => `
    ${t(47 + i * 94, 696, n, { taille: 9.5, poids: i === 3 ? 750 : 500, couleur: i === 3 ? BLEU : GRIS, ancre: 'middle' })}
    <circle cx="${47 + i * 94}" cy="682" r="3" fill="${i === 3 ? BLEU : '#CBD5E1'}"/>
  `).join('')}
`, 'deux devises');

export const MAQUETTES = [
  { svg: MAQUETTE_TABLEAU, titre: 'Tableau de bord', legende: 'Ventes du jour, gain net, crédits à récupérer, péremptions proches.' },
  { svg: MAQUETTE_CAISSE, titre: 'Caisse', legende: 'Vente au comptant ou à crédit, paiement en deux devises, encaissement.' },
  { svg: MAQUETTE_STOCK, titre: 'Suivi de stock', legende: 'Arrivages, quantités, prix, alerte de péremption, valeur du stock.' },
  { svg: MAQUETTE_DEVISES, titre: 'Deux devises', legende: 'Devise principale et secondaire, taux affiché avec les deux devises.' }
];

/** la mention obligatoire : ces images ne sont pas des captures */
export const MENTION_MAQUETTE = 'Schéma du produit, dessiné d’après l’application';
