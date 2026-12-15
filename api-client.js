/**
 * MONTHERIK PARTNER — accès aux données depuis les pages.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * DEUX FAÇONS DE TRAVAILLER, ET UNE SEULE INTERFACE
 *
 * · Sur la machine du développeur, `node server.js` sert les pages et l'API :
 *   tout passe par des adresses relatives.
 *
 * · Sur un hébergeur de fichiers fixes (GitHub Pages), il n'y a pas de serveur.
 *   Les mêmes fonctions passent alors par la base Supabase, qui remplit le même
 *   contrat (voir `supabase/schema.sql` et `donnees-supabase.js`).
 *
 * Les pages ne savent pas laquelle des deux est en service : elles appellent
 * `catalogue()`, `creerVitrine()`, `chargerVitrine()`, comme avant. C'est ce qui
 * permet de changer l'infrastructure sans retoucher un seul écran.
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { logoDe } from './logos.js';
import { lireVitrine, creerVitrine as creerEnBase, lirePrivee, enregistrerPrivee as enregistrerEnBase } from './donnees-supabase.js';

export { logoDe };

/* `location` n'existe pas hors navigateur : on veut pouvoir tester ces
   fonctions en Node sans les simuler */
const ORIGINE = typeof location !== 'undefined' ? location.protocol : 'http:';
export const EN_APERCU = !/^https?:/.test(ORIGINE) || ORIGINE === 'file:';

/* ───────────────────────────────────────────────────────────────────────────
   LES PAGES SONT-ELLES SERVIES PAR `server.js`, OU DÉPOSÉES EN FICHIERS ?

   On ne le devine pas à l'adresse : une page publiée ouverte sur `localhost`
   se croirait sur le serveur, appellerait `/api/...` et échouerait. C'est
   exactement ce qui a rendu un diagnostic faux.

   La réponse est donc INSCRITE À LA GÉNÉRATION : `scripts/pages-publiques.mjs`
   remplace la ligne ci-dessous par `true` dans les pages publiées. En
   développement, elle reste `false` et la détection locale s'applique.
   ─────────────────────────────────────────────────────────────────────────── */
const PUBLIE = true;   /* ← remplacé par true à la génération */

export const AVEC_SERVEUR = !PUBLIE && ORIGINE !== 'file:'
  && /^(localhost|127\.0\.0\.1)$/.test(typeof location !== 'undefined' ? location.hostname : '');

let modeApercu = false;
export function apercuActif() {
  return modeApercu;
}
export function activerApercu() {
  modeApercu = true;
  document.body?.classList.add('mode-apercu');
}

export class ErreurApi extends Error {
  constructor(statut, corps) {
    super(corps?.message || corps?.erreurs && Object.values(corps.erreurs)[0] || 'La demande a échoué.');
    this.statut = statut;
    this.corps = corps;
    this.erreurs = corps?.erreurs ?? null;
  }
}

async function appel(chemin, options = {}) {
  if (modeApercu) throw new ErreurApi(503, { message: 'Aperçu statique : serveur non joignable.' });
  let r;
  try {
    r = await fetch(chemin, {
      headers: { 'content-type': 'application/json', ...(options.headers || {}) },
      ...options
    });
  } catch {
    throw new ErreurApi(0, { message: 'Le serveur est injoignable. Vérifiez votre connexion.' });
  }
  let corps = null;
  try {
    corps = await r.json();
  } catch {
    corps = { ok: false, message: `Réponse illisible du serveur (${r.status}).` };
  }
  if (!r.ok || corps?.ok === false) throw new ErreurApi(r.status, corps);
  return corps;
}

/* Traduit une erreur de la base en erreur d'API : les écrans n'ont qu'un seul
   type d'erreur à connaître. */
function traduire(e) {
  if (e instanceof ErreurApi) return e;
  return new ErreurApi(e?.statut ?? 0, e?.corps ?? { message: e?.message });
}

/* ── le jeu de démonstration, pour l'aperçu hors ligne ────────────────────
   Il ne sert QUE dans un aperçu ouvert sans serveur. Il ne part jamais vers
   une vraie création : on ne fait pas semblant d'avoir enregistré. */

const DEMO = {
  regions: [{ id: 'afrique-centrale', nom: 'Afrique centrale' }],
  moyens: [],
  champs: {},
  offres: {
    prixStandard: { mensuel: 19.99, annuel: 199.99 },
    prixPartenaire: { mensuel: 14.99, annuel: 149.99 },
    offreLancement: { actif: true, prix: 99.99, mois: 12, limite: 20 },
    tarifs: [
      { libelle: 'Abonnement mensuel', prix: 14.99, devise: 'USD', mois: 1 },
      { libelle: 'Abonnement annuel', prix: 149.99, devise: 'USD', mois: 12 }
    ]
  },
  protocole: 'MTP2'
};

const VITRINE_DEMO = {
  slug: 'vitrine-de-demonstration',
  marque: 'Vitrine de démonstration',
  nomAffiche: 'Vitrine de démonstration',
  representant: 'Exemple',
  pays: 'RDC',
  description: '',
  logo: null,
  code: 'EXEM1234PLE5',
  codeLisible: 'EXEM 1234 PLE5',
  codeActif: true,
  reseaux: {},
  moyens: [],
  offres: DEMO.offres
};

/* ── API publique ─────────────────────────────────────────────────────── */

export async function catalogue() {
  /* les prix et les moyens de paiement ne sont plus dans une base : ils sont
     fixes dans le produit. La vitrine n'a donc plus besoin du serveur pour
     s'afficher entièrement. */
  if (!AVEC_SERVEUR) return DEMO;
  try {
    return await appel('/api/public/catalogue');
  } catch {
    return DEMO;
  }
}

/**
 * Le code partenaire, calculé sur place.
 *
 * Il l'était déjà côté serveur par `lib/mtp2.js`. On utilise exactement le même
 * module ici : la page n'a plus besoin d'un aller-retour réseau pour afficher
 * un code, et il ne peut pas y avoir deux calculs différents.
 */
export async function genererCode(whatsapp, pays) {
  const { encoderCodePartenaire } = await import('./lib/mtp2.js');
  const r = encoderCodePartenaire(String(whatsapp ?? ''), pays);
  if (!r.ok) throw new ErreurApi(400, { erreurs: { whatsapp: r.message }, message: r.message });
  return { ok: true, code: r.code, numero: r.numero, protocole: 'MTP2' };
}

export async function creerVitrine(donnees) {
  if (AVEC_SERVEUR) {
    return appel('/api/public/vitrines', { method: 'POST', body: JSON.stringify(donnees) });
  }
  try {
    return await creerEnBase(donnees);
  } catch (e) {
    throw traduire(e);
  }
}

export async function chargerVitrine(slug) {
  if (AVEC_SERVEUR) {
    try {
      return await appel(`/api/public/vitrines/${encodeURIComponent(slug)}`);
    } catch (e) {
      if (e.statut === 404 || e.statut === 410) throw e;
      activerApercu();
      return { ok: true, vitrine: VITRINE_DEMO, demo: true };
    }
  }
  try {
    return await lireVitrine(slug);
  } catch (e) {
    const err = traduire(e);
    if (err.statut === 404 || err.statut === 410) throw err;
    activerApercu();
    return { ok: true, vitrine: VITRINE_DEMO, demo: true };
  }
}

export async function chargerPrivee(token) {
  if (AVEC_SERVEUR) {
    try {
      return await appel(`/api/private/vitrines/${encodeURIComponent(token)}`);
    } catch (e) {
      if (e.statut === 404) throw e;
      activerApercu();
      return { ok: true, vitrine: VITRINE_DEMO, demo: true };
    }
  }
  try {
    return await lirePrivee(token);
  } catch (e) {
    throw traduire(e);
  }
}

export async function enregistrerPrivee(token, changements) {
  if (AVEC_SERVEUR) {
    return appel(`/api/private/vitrines/${encodeURIComponent(token)}`, {
      method: 'PATCH',
      body: JSON.stringify(changements)
    });
  }
  try {
    return await enregistrerEnBase(token, changements);
  } catch (e) {
    throw traduire(e);
  }
}

/* ── les petits services d'écran ──────────────────────────────────────── */

export function echapper(t) {
  return String(t ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

export async function copier(texte, message = 'Copié.') {
  try {
    await navigator.clipboard.writeText(texte);
    toast(message);
    return true;
  } catch {
    /* le presse-papier exige HTTPS ou localhost ; on propose la sélection */
    try {
      const z = document.createElement('textarea');
      z.value = texte;
      z.setAttribute('readonly', '');
      z.style.cssText = 'position:fixed;top:-1000px';
      document.body.appendChild(z);
      z.select();
      document.execCommand('copy');
      z.remove();
      toast(message);
      return true;
    } catch {
      toast('Copie impossible. Sélectionnez le texte à la main.');
      return false;
    }
  }
}

export function toast(message) {
  if (typeof document === 'undefined') return;
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = message;
  t.classList.add('toast--vu');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('toast--vu'), 3200);
}

export function logoHtml(logo) {
  return logoDe(logo);
}

/* ── administration ──────────────────────────────────────────────────────
   Ces fonctions n'existent QUE sur le serveur : l'administration lit toutes
   les vitrines, y compris les jetons, ce qui n'a rien à faire dans une page
   publique. Sur un hébergeur de fichiers, elles répondent franchement qu'elles
   ne sont pas disponibles, plutôt que d'échouer sans explication. */

async function admin(chemin, options = {}) {
  if (!AVEC_SERVEUR) {
    throw new ErreurApi(503, {
      message: 'L’administration demande le serveur Montherik Partner. Elle ne fonctionne pas depuis les pages publiées.'
    });
  }
  return appel(chemin, options);
}

export const adminListe     = () => admin('/api/admin/vitrines');
export const adminOffres    = () => admin('/api/admin/offres');
export const adminJournal   = () => admin('/api/admin/journal');
export const adminActiver   = (id, active) => admin(`/api/admin/vitrines/${id}/active`, { method: 'POST', body: JSON.stringify({ active }) });
export const adminCode      = (id, code) => admin(`/api/admin/vitrines/${id}/code`, { method: 'POST', body: JSON.stringify({ code }) });
export const adminMajOffres = (offres) => admin('/api/admin/offres', { method: 'POST', body: JSON.stringify(offres) });

/** Formate un prix. Utilisé par l'administration et par la vitrine.
 *  Deux décimales, séparateurs français, symbole après le montant. */
export function prix(valeur, devise = 'USD') {
  const n = Number(valeur);
  if (!Number.isFinite(n)) return '—';
  /* Certaines monnaies n'ont pas de subdivision : afficher « 5 000,00 CDF »
     laisserait croire à une précision qui n'existe pas. */
  const SANS_CENTIMES = new Set(['XOF', 'XAF', 'CDF', 'JPY', 'KRW', 'CLP', 'VND']);
  const decimales = SANS_CENTIMES.has(devise) ? 0 : 2;
  const nombre = n.toLocaleString('fr-FR', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales
  });
  const symbole = { USD: '$', EUR: '€', GBP: '£' }[devise] ?? devise;
  return `${nombre} ${symbole}`.trim();
}
