/**
 * MONTHERIK PARTNER — veille de la base.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * LE PROBLÈME
 *
 * Sur l'offre gratuite, Supabase met un projet en pause quand il ne reçoit pas
 * assez d'ACTIVITÉ DE BASE sur les sept derniers jours. La règle exacte, telle
 * que la documente Supabase : les requêtes qui touchent la base comptent (API,
 * SQL, application connectée), et « quelques requêtes par jour » suffisent.
 * Un courriel d'avertissement arrive environ une semaine avant.
 *
 * La pause ne détruit rien — on la lève d'un clic — mais entre-temps la
 * plateforme est morte : plus de création de vitrine, plus de lecture, plus
 * rien. C'est exactement ce qu'un partenaire prendrait pour une panne.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * CE QUE CETTE VEILLE FAIT, ET CE QU'ELLE NE FAIT PAS
 *
 * Elle pose UNE question à la base, une fois par jour, et note la réponse :
 *
 *   POST /rest/v1/rpc/vitrine_publique  {"p_slug": "veille-de-la-base"}
 *
 * Cette requête traverse l'API et interroge vraiment la base : c'est de
 * l'activité au sens de Supabase. Elle ne crée rien, n'écrit rien, ne laisse
 * aucun déchet.
 *
 * Pourquoi une LECTURE et pas une écriture d'un mot par jour ? Parce qu'une
 * écriture exigerait, soit une fonction ouverte à la clé publique — donc un
 * point d'écriture que n'importe qui pourrait appeler — soit une clé de
 * service à ranger dans un coffre. Une lecture donne la même activité sans
 * aucun de ces deux risques. La trace, elle, est tenue dans le dépôt
 * (`veille/etat.json`), où elle est visible et datée.
 *
 * Elle NE remplace pas une vraie fréquentation : si tes partenaires ouvrent
 * leurs vitrines, la base est active d'elle-même et cette veille ne sert à
 * rien. Elle est là pour les semaines creuses.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export const SUPABASE_URL = 'https://bcjrtulmrwfjpejobgvc.supabase.co';
export const CLE_PUBLIEE = 'sb_publishable_dyH8QgP3qvGSj8amsGHqDA_JsfIIALx';

/**
 * Pose la question à la base.
 * @returns {{ ok: boolean, statut: number, dureeMs: number, message?: string }}
 */
export async function sonder(url = SUPABASE_URL, cle = CLE_PUBLIEE) {
  const debut = Date.now();
  let r;
  try {
    r = await fetch(`${url}/rest/v1/rpc/vitrine_publique`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: cle,
        authorization: `Bearer ${cle}`
      },
      body: JSON.stringify({ p_slug: 'veille-de-la-base' }),
      signal: AbortSignal.timeout(20_000)
    });
  } catch (e) {
    return { ok: false, statut: 0, dureeMs: Date.now() - debut, message: `injoignable : ${e.message}` };
  }
  const dureeMs = Date.now() - debut;

  /* Un projet en pause répond 540 (ou 503). On le nomme, plutôt que de laisser
     un « échec » vague : c'est le seul cas où il y a quelque chose à faire. */
  if (r.status === 540 || r.status === 503) {
    return { ok: false, statut: r.status, dureeMs,
      message: 'projet en pause ou en cours de réveil — à reprendre depuis le tableau de bord Supabase' };
  }
  if (!r.ok) {
    return { ok: false, statut: r.status, dureeMs, message: `réponse ${r.status}` };
  }

  /* La fonction rend `null` pour un slug inconnu : c'est la réponse NORMALE.
     Ce qui compte est que la base ait répondu. */
  let corps = null;
  try {
    corps = await r.json();
  } catch {
    return { ok: false, statut: r.status, dureeMs, message: 'réponse illisible' };
  }
  const normale = corps === null || corps === undefined || typeof corps === 'object';
  return { ok: normale, statut: r.status, dureeMs,
    message: normale ? undefined : 'réponse inattendue' };
}

/* ══════════════════════════════════════════════════════════════════════════
   LE BATTEMENT — une écriture minuscule par jour.
   À n'utiliser que si tu as exécuté `veille/battement.sql` dans Supabase.
   Elle écrit UNE ligne d'horodatage et rien d'autre : aucun faux partenaire,
   aucun faux code, rien qui puisse être confondu avec une vraie donnée.
   La trace utile, elle, reste dans le dépôt (veille/etat.json).
   ══════════════════════════════════════════════════════════════════════════ */
export async function battre(url = SUPABASE_URL, cle = CLE_PUBLIEE, source = 'github-veille') {
  const debut = Date.now();
  let r;
  try {
    r = await fetch(`${url}/rest/v1/rpc/battement`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: cle,
        authorization: `Bearer ${cle}`
      },
      body: JSON.stringify({ p_source: source }),
      signal: AbortSignal.timeout(20_000)
    });
  } catch (e) {
    return { ok: false, statut: 0, dureeMs: Date.now() - debut, message: `injoignable : ${e.message}` };
  }
  const dureeMs = Date.now() - debut;
  if (r.status === 540 || r.status === 503) {
    return { ok: false, statut: r.status, dureeMs, message: 'projet en pause — tableau de bord Supabase → Resume project' };
  }
  if (!r.ok) {
    return { ok: false, statut: r.status, dureeMs, message: `réponse ${r.status}` };
  }
  return { ok: true, statut: r.status, dureeMs };
}

/* ── en ligne de commande ────────────────────────────────────────────────
   `node scripts/veiller-base.mjs`            → une fois
   `node scripts/veiller-base.mjs --complet`  → avec le détail de l'état  */

if (import.meta.url === `file://${process.argv[1]}`) {
  const modeEcriture = process.argv.includes('--battement');
  const res = modeEcriture ? await battre() : await sonder();
  const quand = new Date().toISOString();
  console.log(`${res.ok ? '✓' : '✗'} base ${res.ok ? 'vivante' : 'MUETTE'}${modeEcriture ? ' (battement écrit)' : ''} — ${quand} (${res.dureeMs} ms, HTTP ${res.statut})`);
  if (!res.ok) {
    console.log(`  ${res.message}`);
    if (res.statut === 540 || res.statut === 503) {
      console.log('  Pause confirmée : tableau de bord Supabase → projet → Resume project.');
    } else if (res.statut === 404 && modeEcriture) {
      console.log('  La fonction `battement` n\'existe pas encore : exécute veille/battement.sql dans Supabase.');
    } else {
      console.log('  Vérifie la clé publiée et l\'URL du projet.');
    }
    process.exit(1);
  }
  if (process.argv.includes('--complet')) {
    /* une seconde requête, sur une autre fonction, pour vérifier que la lecture
       d'une vitrine réelle répond aussi */
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/vitrine_privee`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: CLE_PUBLIEE,
        authorization: `Bearer ${CLE_PUBLIEE}` },
      body: JSON.stringify({ p_jeton: 'x'.repeat(32) }),
      signal: AbortSignal.timeout(20_000)
    });
    console.log('  seconde route :', r.status === 200 ? 'répond ✓' : `HTTP ${r.status}`);
  }
}
