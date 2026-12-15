/**
 * MONTHERIK PARTNER — code partenaire
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * CE FICHIER EST LA COPIE CONFORME DU PROTOCOLE MTP2 DE PHARMACAISSE POS.
 *
 * Il n'a pas été réécrit « d'après une idée » : il reprend, ligne pour ligne,
 * `src/services/partnerCodeMtp2.ts` de PharmaCaisse POS (version 4.0.0).
 * Un code produit ici doit être déchiffrable par l'application, et inversement.
 *
 * Les trois constantes qui décident de la compatibilité et qui ne doivent
 * JAMAIS changer sans casser tous les codes déjà distribués :
 *
 *     LETTRES      = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 *     NB_LETTRES   = 9
 *     CLE          = [7, 19, 3, 13, 21, 1, 11, 17, 5]
 *
 * Et deux règles de calcul qui surprennent au premier regard :
 *
 *   • la substitution est MODULO 24, pas modulo 26. L'alphabet en compte 26,
 *     mais seules les 24 premières sont utilisées à l'encodage ; les lettres de
 *     rang 24 et 25 (Y et Z) n'apparaissent jamais à une position lettrée.
 *     C'est ce détail qui fait échouer toute réimplémentation improvisée.
 *
 *   • les positions lettrées sont réparties par `floor(k × longueur / 9)`, donc
 *     elles dépendent de la LONGUEUR du numéro. Le décodeur les recalcule à
 *     partir de la seule longueur du code — rien n'est stocké.
 *
 * CE N'EST PAS DU CHIFFREMENT : c'est une obfuscation. N'importe qui peut
 * décoder un code qu'il possède. Le code n'est ni une preuve d'identité, ni une
 * licence, ni une autorisation de paiement.
 * ═══════════════════════════════════════════════════════════════════════════
 */

const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NB_LETTRES = 9;
const LONGUEUR_MIN = 10;
const LONGUEUR_MAX = 15;
const CLE = [7, 19, 3, 13, 21, 1, 11, 17, 5];

export const MTP2 = {
  VERSION: 2,
  LETTRES,
  CLE,
  NB_LETTRES,
  LONGUEUR_MIN,
  LONGUEUR_MAX,
  EXEMPLE: 'KZWO3H5TN8L6X'
};

/** Les positions qui portent une lettre, réparties sur la longueur du code. */
export function positionsLettrees(longueur) {
  const out = [];
  for (let k = 0; k < NB_LETTRES; k++) {
    const p = Math.floor((k * longueur) / NB_LETTRES);
    if (p < longueur && !out.includes(p)) out.push(p);
  }
  return out;
}

/** L'ordre de lecture des chiffres portés par les lettres (pas de 5, mod 9). */
export function rangsMelange() {
  const out = [];
  let cur = 0;
  for (let k = 0; k < NB_LETTRES; k++) {
    out.push(cur);
    cur = (cur + 5) % NB_LETTRES;
  }
  return out;
}

/**
 * Le chiffre 0-9 porté par une lettre.
 * Modulo 24 — et non 26 : voir l'avertissement en tête de fichier.
 */
export function lettreVersChiffre(lettre, rang) {
  const i = LETTRES.indexOf(lettre);
  if (i < 0) return -1;
  const d = (i - CLE[rang % CLE.length] + 240) % 24;
  return d <= 9 ? d : -1;
}

/** La lettre qui porte un chiffre, à un rang donné. */
export function chiffreVersLettre(chiffre, rang) {
  return LETTRES[(chiffre + CLE[rang % CLE.length]) % 24];
}

/**
 * Nettoie un numéro international saisi par un humain.
 *
 * TOLÉRANT PAR NÉCESSITÉ. Un influenceur écrit son numéro comme il le dit au
 * téléphone : « 0983009563 », « 00243 983 00 95 63 », « +243 (0) 983 009 563 »,
 * avec des tirets, des points, des espaces insécables. Refuser ces formes fait
 * perdre des inscrits pour rien. On nettoie donc vraiment :
 *
 *   • on retire tout ce qui n'est pas un chiffre, sauf le + initial ;
 *   • 00 international devient + ;
 *   • un zéro après l'indicatif pays est retiré (+243 (0)983… → +243983…) ;
 *   • un numéro national sans indicatif est complété avec celui du pays déclaré,
 *     quand on nous le donne (0983009563 → +243983009563).
 *
 * `pays` est facultatif et n'ajoute aucun comportement quand il est absent :
 * les codes déjà distribués ne changent pas.
 */
export function chiffresE164(brut, pays) {
  if (typeof brut === 'string' || typeof brut === 'number') {
    let s = String(brut).trim().replace(/[^0-9+]/g, '');
    let international = s.startsWith('+');
    s = s.replace(/\+/g, '');
    if (!international && s.startsWith('00')) { s = s.slice(2); international = true; }
    if (!/^\d+$/.test(s)) return null;

    if (!international) {
      const indicatif = INDICATIFS[normaliserPays(pays)];
      if (indicatif) {
        /* national : on retire le 0 de tête s'il y en a un, puis on complète */
        s = indicatif + s.replace(/^0+/, '');
      } else if (s.startsWith('0')) {
        /* sans pays connu, un zéro de tête ne peut pas être interprété */
        return null;
      }
    } else {
      /* +243 (0) 983… : le zéro entre parenthèses est un usage local */
      s = retirerZeroApresIndicatif(s);
    }

    if (!/^\d+$/.test(s)) return null;
    if (s.length < LONGUEUR_MIN || s.length > LONGUEUR_MAX) return null;
    if (s.startsWith('0')) return null;
    return s;
  }
  return null;
}

/** Indicatifs des pays où le programme est ouvert. Table courte et explicite :
 *  on n'invente pas un indicatif pour un pays qu'on ne connaît pas. */
export const INDICATIFS = {
  'rdc': '243', 'republique democratique du congo': '243', 'congo-kinshasa': '243', 'kinshasa': '243',
  'congo': '242', 'congo-brazzaville': '242',
  "cote d'ivoire": '225', 'cote divoire': '225',
  'senegal': '221', 'mali': '223', 'burkina faso': '226', 'benin': '229', 'togo': '228',
  'niger': '227', 'guinee': '224', 'cameroun': '237', 'gabon': '241', 'tchad': '235',
  'centrafrique': '236', 'rwanda': '250', 'burundi': '257', 'ouganda': '256',
  'tanzanie': '255', 'kenya': '254', 'nigeria': '234', 'ghana': '233', 'maroc': '212',
  'algerie': '213', 'tunisie': '216', 'egypte': '20', 'afrique du sud': '27',
  'france': '33', 'belgique': '32', 'suisse': '41', 'canada': '1', 'etats-unis': '1'
};

/** « République Démocratique du Congo » → « republique democratique du congo » */
export function normaliserPays(pays) {
  return String(pays ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z '-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Enlève le zéro d'usage local juste après l'indicatif pays. */
function retirerZeroApresIndicatif(s) {
  for (const ind of new Set(Object.values(INDICATIFS))) {
    if (s.startsWith(ind + '0')) return ind + s.slice(ind.length + 1).replace(/^0+/, '');
  }
  return s;
}

/** Nettoie un code saisi : on enlève les ornements de lecture, rien d'autre. */
export function nettoyerCode(saisie) {
  return String(saisie ?? '')
    .toUpperCase()
    .replace(/[\s.\-–—/|_]/g, '');
}

/**
 * Fabrique le code partenaire à partir du numéro WhatsApp international.
 * C'est la fonction que la plateforme appelle à chaque création de vitrine.
 */
export function encoderCodePartenaire(numero, pays) {
  const chiffres = chiffresE164(numero, pays);
  if (!chiffres) {
    return {
      ok: false,
      raison: 'numero',
      message:
        'Numéro invalide : il faut 10 à 15 chiffres, indicatif du pays compris. Exemple : +243 983 009 563. Un numéro national écrit avec son zéro de tête est accepté si vous indiquez votre pays juste au-dessus.'
    };
  }

  const positions = positionsLettrees(chiffres.length);
  const ordre = rangsMelange(chiffres.length);
  const out = new Array(chiffres.length);

  for (let k = 0; k < positions.length; k++) {
    out[positions[k]] = chiffreVersLettre(Number(chiffres[ordre[k]]), k);
  }
  let libre = 0;
  for (let i = 0; i < chiffres.length; i++) {
    if (positions.includes(i)) continue;
    out[i] = chiffres[NB_LETTRES + libre];
    libre++;
  }
  /* On rend AUSSI le numéro nettoyé : sans lui, l'appelant enregistrait
     « +undefined » comme WhatsApp du partenaire (bug réel, trouvé en test). */
  return { ok: true, code: out.join(''), numero: chiffres };
}

/**
 * Relit un code partenaire et retrouve le numéro international.
 * C'est exactement ce que fait PharmaCaisse POS quand le pharmacien saisit
 * le code dans l'application.
 */
export function decoderCodePartenaire(saisie) {
  if (typeof saisie !== 'string') {
    return { ok: false, raison: 'type', message: 'Ce code partenaire n’est pas lisible.' };
  }
  const code = nettoyerCode(saisie);
  if (!code) {
    return { ok: false, raison: 'vide', message: 'Saisissez le code transmis par votre partenaire.' };
  }
  if (code.length < LONGUEUR_MIN || code.length > LONGUEUR_MAX) {
    return {
      ok: false,
      raison: 'longueur',
      message: `Un code partenaire compte entre ${LONGUEUR_MIN} et ${LONGUEUR_MAX} caractères selon le pays. Celui-ci en fait ${code.length}.`
    };
  }
  if (!/^[A-Z0-9]+$/.test(code)) {
    return {
      ok: false,
      raison: 'caractere',
      message: 'Un code partenaire ne contient que des lettres et des chiffres, sans accent ni symbole.'
    };
  }

  const positions = positionsLettrees(code.length);
  const ordre = rangsMelange(code.length);
  const neuf = new Array(NB_LETTRES);
  const clairs = [];

  for (let i = 0; i < code.length; i++) {
    const k = positions.indexOf(i);
    if (k >= 0) {
      const d = lettreVersChiffre(code[i], k);
      if (d < 0) {
        return {
          ok: false,
          raison: 'substitution',
          message:
            'Ce code contient une erreur : une lettre ne correspond à aucun chiffre à cette place. Vérifiez-le auprès de votre partenaire.'
        };
      }
      neuf[ordre[k]] = String(d);
    } else {
      if (!/\d/.test(code[i])) {
        return {
          ok: false,
          raison: 'caractere',
          message:
            'Ce code contient une erreur : un chiffre est attendu à cette position. Vérifiez-le auprès de votre partenaire.'
        };
      }
      clairs.push(code[i]);
    }
  }

  const chiffres = [];
  for (let i = 0; i < NB_LETTRES; i++) if (neuf[i] !== undefined) chiffres.push(neuf[i]);
  for (const c of clairs) chiffres.push(c);

  const numero = chiffres.join('');
  if (numero.length < LONGUEUR_MIN || numero.length > LONGUEUR_MAX || numero.startsWith('0')) {
    return {
      ok: false,
      raison: 'numero',
      message: 'Ce code ne correspond à aucun numéro international valide.'
    };
  }

  return {
    ok: true,
    numero,
    lienWhatsApp: `https://wa.me/${numero}`,
    protocole: MTP2.VERSION,
    versionProtocole: MTP2.VERSION
  };
}

/** Forme lisible d'un code, par groupes de 4 — pour l'affichage seulement. */
export function codeLisible(code) {
  return String(code ?? '').replace(/(.{4})(?=.)/g, '$1 ');
}

/** Un lien wa.me avec un message pré-rempli. */
export function lienWhatsApp(numero, message) {
  const propre = String(numero ?? '').replace(/[^0-9]/g, '');
  const base = `https://wa.me/${propre}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
