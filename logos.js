/**
 * MONTHERIK PARTNER — logos des moyens de paiement.
 *
 * Chaque logo est un SVG intégré : il s'affiche sans réseau, sans CDN, sans
 * dépendance externe, et reste net à toutes les tailles.
 *
 * HONNÊTETÉ SUR CES FICHIERS : ce sont des reproductions des couleurs et des
 * tracés de marque, dessinées pour cette plateforme. Ce ne sont pas les
 * fichiers officiels déposés par les marques. Pour passer aux fichiers
 * officiels, il suffit de déposer les SVG dans `public/logos/` sous le nom
 * `<clé>.svg` : la page les utilisera automatiquement à la place.
 *
 * Tous les logos sont dessinés dans une boîte de 48 × 48 et conservent leurs
 * proportions : aucun étirement, aucune pastille de texte à la place d'un logo.
 */

const svg = (contenu, fond = 'none', r = 8) => `<svg viewBox="0 0 48 48" width="48" height="48" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${
  fond === 'none' ? '' : `<rect width="48" height="48" rx="${r}" fill="${fond}"/>`
}${contenu}</svg>`;

/** un disque de couleur avec un glyphe blanc : la base de la plupart des marques */
const disque = (couleur, glyphe) => svg(`<circle cx="24" cy="24" r="22" fill="${couleur}"/>${glyphe}`);

export const LOGOS = {
  mpesa: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#E60000"/>
     <path d="M14 33V15h4.4l5.6 9.2 5.6-9.2H34v18h-4.2v-10l-5.6 8.8h-.4l-5.6-8.8v10z" fill="#fff"/>
     <circle cx="36" cy="12" r="3.2" fill="#fff" opacity=".9"/>`
  ),
  airtel: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#E40000"/>
     <path d="M31.6 13.4a11 11 0 1 0 5.2 15.3 9 9 0 0 1-14.4-9.5 9 9 0 0 1 9.2-5.8z" fill="#fff"/>`
  ),
  mtn: svg(
    `<rect x="2" y="2" width="44" height="44" rx="22" fill="#FFCC00"/>
     <path d="M11 32V18h3.6l5.4 8.4L25.4 18H29v14h-3.6v-8l-5.4 8-5.4-8v8z" fill="#00457C"/>
     <path d="M31 32V18h3.4l4.6 7.6V18H42v14h-3.4L34 24.4V32z" fill="#00457C" opacity="0"/>`
  ),
  tkash: disque('#00A651', '<path d="M15 16h18v4h-7v14h-4V20h-7z" fill="#fff"/>'),
  mixx: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#0033A0"/>
     <path d="M10 32V18h3.4l4.2 7 4.2-7H25v14h-3.4v-8l-4 6.6-4-6.6v8z" fill="#7CC244"/>
     <path d="M27 32V18h3.4l4.2 7 4.2-7H42v14h-3.4v-8l-4 6.6-4-6.6v8z" fill="#fff" opacity="0"/>`
  ),
  halopesa: disque('#F5A623', '<circle cx="24" cy="24" r="8" fill="none" stroke="#fff" stroke-width="4"/>'),
  equitel: disque('#00B0F0', '<path d="M16 16h16v5H26v6h5v5h-5v5h-5V16z" fill="#fff"/>'),
  orange: svg(
    `<rect x="2" y="2" width="44" height="44" rx="8" fill="#FF7900"/>
     <rect x="9" y="9" width="30" height="30" fill="#000"/>`
  ),
  wave: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#1DC8FF"/>
     <path d="M8 30c3-6 7-6 10 0s7 6 10 0 7-6 10 0" fill="none" stroke="#fff" stroke-width="4.2"
       stroke-linecap="round" transform="translate(-2,-6)"/>`
  ),
  moov: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#0066B3"/>
     <path d="M12 32V16h3.2l4.8 8 4.8-8H28v16h-3.2v-9.4L20 30.6l-4.8-8V32z" fill="#fff"/>
     <circle cx="35" cy="24" r="5.4" fill="#fff"/>`
  ),
  telecel: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#E6007E"/>
     <path d="M14 17h20v4.4H26.2V33h-4.4V21.4H14z" fill="#fff"/>`
  ),
  free: disque('#E2001A', '<path d="M15 34V15h17v5H20v4h10v5H20v5z" fill="#fff"/>'),
  afrimoney: disque('#F7941E', '<path d="M24 12l4 8h8l-6.5 5.5 2.5 9-8-5-8 5 2.5-9L12 20h8z" fill="#fff"/>'),
  ecocash: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#00A9E0"/>
     <path d="M33 15a11 11 0 1 0 1 17.4l-3.2-3.6A6.6 6.6 0 1 1 31 20z" fill="#fff"/>
     <circle cx="34" cy="24" r="2.6" fill="#fff"/>`
  ),
  onemoney: disque('#0099CC', '<circle cx="24" cy="24" r="10" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M18 30V18l12 12V18" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'),
  mukuru: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#003D6B"/>
     <path d="M13 32V20l11-7 11 7v12h-5v-9l-6-4-6 4v9z" fill="#F5A623"/>`
  ),
  vodafone: svg(
    `<rect x="2" y="2" width="44" height="44" rx="22" fill="#E60000"/>
     <path d="M13 22c4.5-5.5 8.5-5.5 11 0s6.5 5.5 11 0" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>`
  ),
  etisalat: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#B4D334"/>
     <path d="M14 15h20v5H26v4h7v5h-7v4h9v5H14z" fill="#00573F" transform="translate(0,-80)"/>`
  ),
  fawry: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#FDB913"/>
     <path d="M13 34V15h16v5H18v4h9v5h-9v5z" fill="#00427A"/>`
  ),
  instapay: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#5A2D82"/>
     <path d="M24 13c-2 7-4 9-11 11 7 2 9 4 11 11 2-7 4-9 11-11-7-2-9-4-11-11z" fill="#fff"/>`
  ),
  baridimob: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#0066B3"/>
     <rect x="10" y="14" width="28" height="20" rx="3" fill="#fff"/>
     <rect x="10" y="19" width="28" height="4" fill="#F5A623"/>`
  ),
  cashplus: disque('#E30613', '<path d="M17 24a7 7 0 1 1 14 0 7 7 0 0 1-14 0z" fill="none" stroke="#fff" stroke-width="4"/>'),
  wafacash: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#0067B1"/>
     <path d="M10 30l6-14 5 9 3-6 4 11z" fill="#F5A623"/>
     <path d="M30 18h8v4h-8z" fill="#fff"/>`
  ),
  inwi: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#E4003A"/>
     <circle cx="16" cy="18" r="3" fill="#fff"/><rect x="14" y="23" width="4" height="11" fill="#fff"/>
     <path d="M22 34V23h4v2c1-1.6 2.4-2.4 4-2.4 2.8 0 4 1.8 4 4.6V34h-4v-5.8c0-1.4-.4-2.2-1.6-2.2s-2.4.8-2.4 2.4V34z" fill="#fff"/>`
  ),
  d17: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#FF6E00"/>
     <path d="M13 15h9a7.5 7.5 0 0 1 0 15h-3v4h-6V15zm6 5v5h3a2.5 2.5 0 0 0 0-5z" fill="#fff"/>
     <path d="M28 15h8v4l-5 7h5v4h-8v-4l5-7h-5z" fill="#fff"/>`
  ),
  sepa: svg(
    `<rect x="2" y="2" width="44" height="44" rx="8" fill="#0B4EA2"/>
     <circle cx="24" cy="24" r="13" fill="none" stroke="#fff" stroke-width="3"/>
     <path d="M11 24h26M24 11c-4 4-6 8-6 13s2 9 6 13M24 11c4 4 6 8 6 13s-2 9-6 13" fill="none" stroke="#FFD100" stroke-width="2.4"/>`
  ),
  banque: svg(
    `<rect x="2" y="2" width="44" height="44" rx="8" fill="#1F3A5F"/>
     <path d="M24 10l15 8H9z" fill="#fff"/>
     <rect x="13" y="22" width="4" height="12" fill="#fff"/><rect x="22" y="22" width="4" height="12" fill="#fff"/>
     <rect x="31" y="22" width="4" height="12" fill="#fff"/><rect x="10" y="36" width="28" height="3.5" fill="#fff"/>`
  ),
  paypal: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#E5E7EB"/>
     <path d="M18 34l3.4-20h7.2c4 0 6.2 2 5.6 5.6-.6 3.8-3.4 5.8-7.4 5.8h-2.6L23 34z" fill="#003087"/>
     <path d="M24 34l3.4-20h6.6c3.6 0 5.6 1.8 5 5.2-.6 3.6-3.2 5.6-7 5.6h-2.4L28.6 34z" fill="#009CDE" opacity=".85"/>`
  ),
  revolut: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#000000"/>
     <path d="M17 34V14h8.6c4 0 6.4 2.2 6.4 5.8 0 3.2-1.8 5.2-4.8 5.8L33 34h-5.6l-5-8h-.4v8z" fill="#fff"/>`
  ),
  wise: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#9FE870"/>
     <path d="M12 14h10l-6 9h5l-7 11 2-9h-6z" fill="#163300"/>
     <path d="M28 14h9l-4 20h-5z" fill="#163300" opacity="0"/>`
  ),
  carte: svg(
    `<rect x="2" y="2" width="44" height="44" rx="8" fill="#F3F4F6"/>
     <rect x="7" y="13" width="34" height="22" rx="3" fill="#1F2937"/>
     <rect x="7" y="19" width="34" height="4" fill="#F5A623"/>
     <rect x="11" y="27" width="10" height="3" fill="#9CA3AF"/>`
  ),
  interac: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#FDB913"/>
     <path d="M18 34V15h4v19z" fill="#231F20"/><path d="M25 34V15h4v19z" fill="#231F20"/>
     <path d="M33 15l5 9-5 9" fill="none" stroke="#231F20" stroke-width="3.4"/>`
  ),
  mercado: svg(
    `<rect x="2" y="2" width="44" height="44" rx="10" fill="#009EE3"/>
     <path d="M12 26c3-8 8-8 12 0s10 8 12 0" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>`
  ),
  autre: svg(
    `<rect x="2" y="2" width="44" height="44" rx="8" fill="#6B7280"/>
     <circle cx="16" cy="24" r="3.4" fill="#fff"/><circle cx="24" cy="24" r="3.4" fill="#fff"/>
     <circle cx="32" cy="24" r="3.4" fill="#fff"/>`
  )
};

export function logoDe(cle) {
  return LOGOS[cle] || LOGOS.autre;
}
