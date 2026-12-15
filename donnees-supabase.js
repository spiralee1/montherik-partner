/**
 * MONTHERIK PARTNER — accès aux données, sans serveur.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * CE QUE CE FICHIER REMPLACE
 *
 * Il remplace `server.js` pour les trois opérations dont le navigateur a besoin
 * quand la plateforme est déposée sur un hébergeur de fichiers fixes, où rien
 * ne peut s'exécuter côté serveur :
 *
 *   · lire une vitrine                 → `vitrine_publique(slug)`
 *   · créer une vitrine                → `creer_vitrine(...)`
 *   · relire ses propres données       → par son jeton de modification
 *
 * CE QUI N'A PAS CHANGÉ, ET NE CHANGERA PAS
 *
 * Le code partenaire reste calculé par `lib/mtp2.js` — la copie conforme du
 * protocole de PharmaCaisse POS. On ne le recalcule pas en SQL : deux
 * implémentations d'un même protocole finissent par diverger, et un code faux
 * est un partenaire qui ne touche pas son argent.
 *
 * Le numéro WhatsApp ne sort JAMAIS d'ici. Il est transformé en empreinte
 * SHA-256 avant l'envoi (`numeroEmpreinte`), et la base ne conserve que cela.
 * Le protocole MTP2 étant réversible, quiconque connaîtrait l'empreinte d'un
 * numéro pourrait en tirer le code : l'empreinte est donc traitée comme un
 * secret, et n'est jamais renvoyée par la lecture publique.
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { encoderCodePartenaire, chiffresE164 } from './lib/mtp2.js';
import { fabriquerSlug, jeton } from './noms.js';

/* ── l'adresse du projet Supabase ─────────────────────────────────────────── */
export const SUPABASE = {
  url: 'https://bcjrtulmrwfjpejobgvc.supabase.co',
  /* La clé PUBLIÉE : elle est faite pour être dans le code des pages. Ce qu'elle
     peut faire est décidé par les politiques et les fonctions de la base, pas
     par le secret de cette chaîne. Voir supabase/schema.sql. */
  cle: 'sb_publishable_dyH8QgP3qvGSj8amsGHqDA_JsfIIALx'
};

/* ── l'appel ──────────────────────────────────────────────────────────────── */

class ErreurDonnees extends Error {
  constructor(statut, corps) {
    super(corps?.message || 'La base de données n’a pas répondu.');
    this.statut = statut;
    this.corps = corps;
  }
}

async function rpc(nom, args) {
  let r;
  try {
    r = await fetch(`${SUPABASE.url}/rest/v1/rpc/${nom}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: SUPABASE.cle,
        authorization: `Bearer ${SUPABASE.cle}`
      },
      body: JSON.stringify(args ?? {})
    });
  } catch {
    throw new ErreurDonnees(0, {
      message: 'La base de données est injoignable. Vérifiez votre connexion, puis réessayez.'
    });
  }
  let corps = null;
  try {
    corps = await r.json();
  } catch {
    corps = null;
  }
  if (!r.ok) {
    throw new ErreurDonnees(r.status, corps ?? {
      message: `La base de données a répondu ${r.status}.`
    });
  }
  return corps;
}

/* ── le numéro, jamais conservé en clair ──────────────────────────────────── */

/**
 * SHA-256 du numéro en chiffres. Même numéro → même empreinte ; l'empreinte
 * ne permet pas de remonter au numéro.
 */
export async function numeroEmpreinte(numeroChiffres) {
  const donnees = new TextEncoder().encode(`montherik-partner:v1:${numeroChiffres}`);
  const digest = await crypto.subtle.digest('SHA-256', donnees);
  return [...new Uint8Array(digest)].map((o) => o.toString(16).padStart(2, '0')).join('');
}

/* ── 1. lire une vitrine ──────────────────────────────────────────────────── */

export async function lireVitrine(slug) {
  const r = await rpc('vitrine_publique', { p_slug: String(slug) });
  if (!r || r.ok !== true) {
    throw new ErreurDonnees(404, { message: 'Cette vitrine n’existe pas.' });
  }
  if (r.desactivee) {
    throw new ErreurDonnees(410, { message: 'Cette vitrine a été désactivée.' });
  }
  return r;
}

/* ── 2. créer une vitrine ─────────────────────────────────────────────────── */

/**
 * LE PARCOURS COMPLET, en un seul appel : la vitrine (règles de l'ancien
 * système) ET sa place dans le portail, dans la même transaction. La base
 * renvoie tous les liens du partenaire. Voir supabase/nouveau-systeme.sql.
 */
export async function creerVitrineComplete({ marque, nomAffiche, representant, pays, whatsapp, description, logo, reseaux }) {
  const m = String(marque ?? '').trim();
  const rep = String(representant ?? '').trim();
  const p = String(pays ?? '').trim();

  if (m.length < 2) throw new ErreurDonnees(400, { erreurs: { marque: 'Le nom de votre marque est nécessaire.' } });
  if (rep.length < 2) throw new ErreurDonnees(400, { erreurs: { representant: 'Votre nom est nécessaire.' } });
  if (!p) throw new ErreurDonnees(400, { erreurs: { pays: 'Indiquez votre pays.' } });

  const enc = encoderCodePartenaire(String(whatsapp ?? ''), p);
  if (!enc.ok) throw new ErreurDonnees(400, { erreurs: { whatsapp: enc.message } });

  const empreinte = await numeroEmpreinte(enc.numero);
  const slugSouhaite = fabriquerSlug(m);

  const r = await rpc('creer_vitrine_complete', {
    p_marque: m,
    p_nom_affiche: String(nomAffiche ?? '').trim().slice(0, 60) || m,
    p_representant: rep,
    p_pays: p,
    p_description: String(description ?? '').trim().slice(0, 600),
    p_logo: String(logo ?? '').slice(0, 400_000),
    p_reseaux: reseaux ?? {},
    p_code: enc.code,
    p_numero_empreinte: empreinte,
    p_slug_souhaite: slugSouhaite,
    p_whatsapp: enc.numero
  });

  if (!r || r.ok !== true) {
    if (r?.champ === 'whatsapp') {
      throw new ErreurDonnees(409, { message: r.message });
    }
    if (r?.champ === 'code') {
      throw new ErreurDonnees(409, {
        message: 'Ce numéro WhatsApp a déjà une vitrine. Si elle est à vous, '
          + 'rouvrez votre lien privé de modification.'
      });
    }
    if (r?.champ) {
      throw new ErreurDonnees(400, { erreurs: { [r.champ]: r.message } });
    }
    throw new ErreurDonnees(500, { message: r?.message || 'La vitrine n’a pas pu être enregistrée.' });
  }

  return {
    ok: true,
    slug: r.slug,
    code: r.code,
    lien: r.liens.vitrine,
    jeton: r.jeton_edition,
    lienModification: r.liens.modification,
    lienPortail: r.liens.portail,
    lienApk: r.liens.apk,
    jetonPortail: r.jeton,
    apiCle: r.api_cle,
    avertissement:
      'Ces liens remplacent un compte et un mot de passe. Copiez-les maintenant, surtout le lien privé de modification : il ne s’affichera plus.'
  };
}

/**
 * Le même contrat que l'ancien `POST /api/public/vitrines`, à la lettre :
 * mêmes messages de refus, même forme de réponse. Le jour où l'on repasse sur
 * un serveur, l'écran n'aura pas à changer.
 */
export async function creerVitrine({ marque, nomAffiche, representant, pays, whatsapp, description, logo, reseaux }) {
  const m = String(marque ?? '').trim();
  const rep = String(representant ?? '').trim();
  const p = String(pays ?? '').trim();

  if (m.length < 2) throw new ErreurDonnees(400, { erreurs: { marque: 'Le nom de votre marque est nécessaire.' } });
  if (rep.length < 2) throw new ErreurDonnees(400, { erreurs: { representant: 'Votre nom est nécessaire.' } });
  if (!p) throw new ErreurDonnees(400, { erreurs: { pays: 'Indiquez votre pays.' } });

  /* le protocole, à l'identique */
  const enc = encoderCodePartenaire(String(whatsapp ?? ''), p);
  if (!enc.ok) throw new ErreurDonnees(400, { erreurs: { whatsapp: enc.message } });

  const empreinte = await numeroEmpreinte(enc.numero);
  const slugSouhaite = fabriquerSlug(m);

  const r = await rpc('creer_vitrine', {
    p_marque: m,
    p_nom_affiche: String(nomAffiche ?? '').trim().slice(0, 60) || m,
    p_representant: rep,
    p_pays: p,
    p_description: String(description ?? '').trim().slice(0, 600),
    p_logo: String(logo ?? '').slice(0, 400_000),
    p_reseaux: reseaux ?? {},
    p_code: enc.code,
    p_numero_empreinte: empreinte,
    p_slug_souhaite: slugSouhaite
  });

  if (!r || r.ok !== true) {
    /* les refus de la base sont traduits en messages d'écran, comme avant */
    if (r?.champ === 'whatsapp') {
      throw new ErreurDonnees(409, { message: r.message });
    }
    if (r?.champ === 'code') {
      /* La base vérifie le code avant le numéro. Or, le protocole étant
         déterministe, deux vitrines en conflit de code ont presque toujours le
         même numéro derrière : c'est la cause réelle, et c'est elle qu'il faut
         nommer — sinon le partenaire cherche un problème qui n'existe pas. */
      throw new ErreurDonnees(409, {
        message: 'Ce numéro WhatsApp a déjà une vitrine. Si elle est à vous, '
          + 'rouvrez votre lien privé de modification.'
      });
    }
    if (r?.champ) {
      throw new ErreurDonnees(400, { erreurs: { [r.champ]: r.message } });
    }
    throw new ErreurDonnees(500, { message: r?.message || 'La vitrine n’a pas pu être enregistrée.' });
  }

  return {
    ok: true,
    slug: r.slug,
    code: r.code,
    /* l'adresse réelle de la page publiée pour cette vitrine */
    lien: `${adressePublique()}p/${r.slug}/`,
    jeton: r.jeton,
    lienModification: `${adressePublique()}modifier.html?lien=${r.jeton}`,
    avertissement:
      'Ce lien de modification ne s’affichera plus jamais. Copiez-le maintenant : sans lui, vous ne pourrez plus corriger votre vitrine.'
  };
}

/** L'adresse publiée de la plateforme, déduite de l'adresse courante. */
export function adressePublique() {
  if (typeof location === 'undefined') return '/';
  const ici = location.pathname.replace(/[^/]*$/, '');
  return location.origin + ici;
}

/* ── 3. relire ses propres données par son jeton ───────────────────────────
   La base ne donne aucun accès direct aux tables : cette lecture passera par
   une fonction `vitrine_privee(jeton)` (voir la note en fin de schema.sql).
   Tant qu'elle n'existe pas, la page de modification le dit franchement plutôt
   que d'afficher un formulaire qui ne peut pas enregistrer. */

export async function lirePrivee(token) {
  const r = await rpc('vitrine_privee', { p_jeton: String(token) });
  if (!r || r.ok !== true) {
    throw new ErreurDonnees(404, { message: 'Ce lien de modification n’est pas valide.' });
  }
  return r;
}

export { jeton };

/* ── 4. modifier sa vitrine, par son jeton ──────────────────────────────── */

export async function enregistrerPrivee(token, changements = {}) {
  const r = await rpc('modifier_vitrine', {
    p_jeton: String(token),
    p_marque: changements.marque ?? null,
    p_nom_affiche: changements.nomAffiche ?? null,
    p_representant: changements.representant ?? null,
    p_pays: changements.pays ?? null,
    p_description: changements.description ?? null,
    p_logo: changements.logo ?? null,
    p_reseaux: changements.reseaux ?? null
  });
  if (!r || r.ok !== true) {
    throw new ErreurDonnees(404, { message: r?.message || 'Ce lien de modification n’est pas valide.' });
  }
  return r;
}
