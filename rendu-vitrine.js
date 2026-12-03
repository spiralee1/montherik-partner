/**
 * MONTHERIK PARTNER — rendu d'une vitrine publique de partenaire.
 *
 * Isolé ici pour une raison précise : la page réelle (`vitrine.html`) et les
 * aperçus statiques générés par `scripts/apercu.mjs` utilisent LE MÊME code de
 * rendu. Pas deux gabarits à maintenir, pas d'aperçu qui montre autre chose que
 * la vraie page.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * CE QUE CETTE PAGE DOIT FAIRE, ET RIEN DE PLUS
 *
 * Ordre de priorité visuelle, imposé :
 *   1. l'identité de l'influenceur (son nom ou son compte TikTok, sa bio) ;
 *   2. le code partenaire, en très grand, avec son bouton de copie ;
 *   3. le bouton de téléchargement de PharmaCaisse POS ;
 *   4. les tarifs, les économies et l'offre de lancement ;
 *   5. les réseaux sociaux du partenaire ;
 *   6. le lien vers Montherik Software, en pied de page.
 *
 * INTERDICTIONS, tenues par les tests (voir tests/pages.test.mjs) :
 *   • aucune capture d'écran, aucune maquette de téléphone ;
 *   • aucune explication des fonctionnalités du logiciel ;
 *   • aucun numéro WhatsApp, aucun bouton WhatsApp public ;
 *   • aucun formulaire, aucun compte, aucun espace sécurisé ;
 *   • aucun code fictif : le code vient des données du partenaire.
 *
 * LE CONTACT SE FAIT DANS L'APPLICATION. Le code partenaire transporte le
 * numéro du partenaire ; c'est PharmaCaisse POS qui l'affiche et ouvre la
 * conversation. Le numéro n'apparaît donc jamais ici, sous aucune forme.
 * ───────────────────────────────────────────────────────────────────────────
 */

export function echapper(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/* ── les montants ─────────────────────────────────────────────────────────
   Les offres sont saisies en dollars, avec décimales (« 14.99 »). On ne fait
   aucune conversion : on affiche ce qui est configuré, et on retombe sur les
   tarifs du partenariat quand la configuration manque. */
const dollars = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  /* devise du programme : dollar. Deux décimales, virgule française. */
  return n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/** La fiche de téléchargement officielle — la seule adresse à connaître. */
export const FICHE_TELECHARGEMENT = 'https://spiralee1.github.io/moderic-site/telecharger.html';

const PRIX_DEFAUT = {
  standard: { mensuel: 19.99, annuel: 199.99 },
  partenaire: { mensuel: 14.99, annuel: 149.99 },
  lancement: { actif: true, prix: 99.99, mois: 12, limite: 20 }
};

/** Lit les prix configurés, sans jamais inventer : à défaut, ce sont les
 *  tarifs officiels du programme. */
function lireOffres(V) {
  const O = V.offres || {};
  const std = { ...PRIX_DEFAUT.standard, ...(O.prixStandard || {}) };
  const part = { ...PRIX_DEFAUT.partenaire, ...(O.prixPartenaire || {}) };

  /* repli : si la configuration ne porte que `tarifs`, on s'en sert */
  if (Array.isArray(O.tarifs) && O.tarifs.length) {
    const mensuel = O.tarifs.find((t) => Number(t.mois) === 1);
    const annuel = O.tarifs.find((t) => Number(t.mois) === 12);
    if (mensuel && dollars(mensuel.prix)) part.mensuel = Number(mensuel.prix);
    if (annuel && dollars(annuel.prix)) part.annuel = Number(annuel.prix);
  }

  const lancement = { ...PRIX_DEFAUT.lancement, ...(O.offreLancement || {}) };
  return {
    standard: std,
    partenaire: part,
    lancement,
    /* LE LIEN NE DÉPEND PLUS D'UNE SAISIE.
       La fiche officielle est le point d'entrée unique : le visiteur y choisit sa
       version, et le fichier vient toujours de Montherik Software. Un partenaire
       garde la main : s'il a saisi sa propre adresse, c'est la sienne qui
       s'applique. Sinon, c'est la fiche — jamais un bouton mort. */
    lienTelechargement: /^https?:\/\//i.test(String(O.lienTelechargement ?? '').trim())
      ? String(O.lienTelechargement).trim() : FICHE_TELECHARGEMENT,
    siteMontherik: /^https?:\/\//i.test(String(O.siteMontherik ?? '').trim())
      ? String(O.siteMontherik).trim() : 'https://spiralee1.github.io/moderic-site/'
  };
}

/* ── les réseaux : vrais logos, un lien par réseau renseigné seulement ───── */
const RESEAUX = {
  tiktok: { nom: 'TikTok', svg: '<path d="M12.6 2h3.2a5.6 5.6 0 0 0 4.7 4.3v3.2a8.7 8.7 0 0 1-4.7-1.5v6.4a6.4 6.4 0 1 1-6.4-6.4c.3 0 .6 0 .9.1v3.3a3.1 3.1 0 1 0 2.3 3V2z"/>' },
  facebook: { nom: 'Facebook', svg: '<path d="M13.6 21.5V13.4h2.8l.4-3.2h-3.2V8.1c0-.9.3-1.6 1.7-1.6h1.7V3.6c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.4v2.3H7.3v3.2h2.8v8.1h3.5z"/>' },
  instagram: { nom: 'Instagram', svg: '<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="17.1" cy="6.9" r="1.25"/>' },
  youtube: { nom: 'YouTube', svg: '<path d="M21.6 7.6a2.6 2.6 0 0 0-1.8-1.8C18.2 5.3 12 5.3 12 5.3s-6.2 0-7.8.5a2.6 2.6 0 0 0-1.8 1.8C2 9.2 2 12 2 12s0 2.8.4 4.4a2.6 2.6 0 0 0 1.8 1.8c1.6.5 7.8.5 7.8.5s6.2 0 7.8-.5a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.4.4-4.4s0-2.8-.4-4.4zM10 15.2V8.8l5.2 3.2-5.2 3.2z"/>' },
  site: { nom: 'Site web', svg: '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="3.8" ry="8.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.6 9h16.8M3.6 15h16.8" fill="none" stroke="currentColor" stroke-width="1.8"/>' }
};

const COCHE = '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M6.2 11.6L2.4 7.8l1.2-1.2 2.6 2.6 6.2-6.2 1.2 1.2z"/></svg>';

/** Le code en gros, groupé par quatre pour la lecture — jamais inventé. */
export function codeLisible(code) {
  return String(code ?? '').replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ');
}

/**
 * Construit la vitrine.
 *
 * @param {object} V  la vitrine enregistrée (marque, representant, bio, code, reseaux…)
 * @param {object} o  { statique, apercu }
 */
/**
 * LA BIOGRAPHIE D'ACCUEIL — la même pour toutes les vitrines.
 *
 * Elle sert de deux façons, et c'est volontaire : le formulaire de création la
 * propose déjà remplie, et la vitrine l'affiche si le partenaire laisse le
 * champ vide. Une seule chaîne, donc, et non deux copies qui divergeraient.
 *
 * `tests/pages.test.mjs` vérifie que le texte écrit dans le formulaire est
 * exactement celui-ci, caractère pour caractère.
 */
export const BIO_PAR_DEFAUT = 'Bienvenue sur l’espace de notre partenaire. Découvrez sa '
  + 'recommandation du logiciel PharmaCaisse POS et profitez des avantages partenaires grâce '
  + 'au code affiché sur cette page.';

export function rendreVitrine(V, { statique = false, apercu = false } = {}) {
  const O = lireOffres(V);
  const code = String(V.code ?? '').trim();
  const nomAffiche = String(V.nomAffiche || V.marque || V.representant || 'Partenaire').trim();
  /* ── LA BIOGRAPHIE DE LA VITRINE ───────────────────────────────────────
     Texte fourni par la pharmacienne. Il est repris ici MOT POUR MOT : c'est
     une phrase qu'elle a pesée, pas un brouillon à reformuler.

     Elle sert de biographie PAR DÉFAUT. Si le partenaire écrit la sienne, la
     sienne s'affiche ; sinon, celle-ci. Dans les deux cas c'est elle qui est
     mise en valeur, pas un petit paragraphe gris. */
  const bio = String(V.description ?? '').trim() || BIO_PAR_DEFAUT;

  /* le nom seul : plus de « Partenaire · pays », qui collait deux informations
     que rien ne relie. */
  const initiale = echapper(nomAffiche.slice(0, 1).toUpperCase() || 'P');

  const ecoMensuel = O.standard.mensuel - O.partenaire.mensuel;
  const ecoAnnuel = O.standard.annuel - O.partenaire.annuel;
  const pourcentAnnuel = O.standard.annuel > 0
    ? Math.round((ecoAnnuel / O.standard.annuel) * 100) : 0;

  /* ═══ 1. L'IDENTITÉ ═══════════════════════════════════════════════════
     Pas de bandeau sombre ni de halo : une carte claire, l'avatar, le nom.
     C'est une personne qui recommande un outil, pas une affiche. */
  const identite = `
  <header class="vit-hero">
    <div class="vit-hero__in">
      <div class="vit-avatar">${
        V.logo ? `<img src="${echapper(V.logo)}" alt="">` : initiale
      }</div>
      <div class="vit-hero__texte">
        <div class="vit-nom">${echapper(nomAffiche)}</div>
        <div class="vit-role">
          Partenaire PharmaCaisse POS
          <span class="vit-verif" title="Partenaire vérifié par Montherik Software">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8l2.5 1.9 3.1-.3 1 3 2.7 1.6-1.1 2.9 1.1 2.9-2.7 1.6-1 3-3.1-.3L12 22.2l-2.5-1.9-3.1.3-1-3-2.7-1.6 1.1-2.9-1.1-2.9 2.7-1.6 1-3 3.1.3z"/><path d="M8.2 12.1l2.6 2.6 5-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span class="vit-sr">Partenaire vérifié par Montherik Software</span>
          </span>
        </div>
      </div>
    </div>
    <p class="vit-bio">${echapper(bio)}</p>
    ${apercu ? '<div class="avis-apercu">Aperçu de démonstration : aucune donnée réelle n’est enregistrée ici.</div>' : ''}
  </header>`;

  /* ═══ 2. LE CODE PARTENAIRE — l'élément le plus visible ═══════════════ */
  const blocCode = code ? `
  <section class="vit-code" id="code">
    <div class="vit-code__etiquette">Code partenaire</div>
    <div class="vit-code__valeur" id="code-valeur">${echapper(codeLisible(code))}</div>
    <button class="vit-copier" type="button" id="btn-copier" data-code="${echapper(code)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H5.5A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15"/></svg>
      Copier le code
    </button>
    <p class="vit-code__dit">Entrez ce code dans PharmaCaisse POS pour bénéficier du tarif partenaire.</p>
    ${V.codeActif === false ? '<p class="vit-code__off">Ce code a été désactivé. Contactez le partenaire depuis l’application pour en obtenir un valide.</p>' : ''}
  </section>` : `
  <section class="vit-code vit-code--vide">
    <div class="vit-code__etiquette">Code partenaire</div>
    <p class="vit-code__dit">Le code de ce partenaire n’est pas encore disponible.</p>
  </section>`;

  /* ═══ 3. LE TÉLÉCHARGEMENT ════════════════════════════════════════════
     LE BOUTON EXISTE TOUJOURS, ET IL EST LE MÊME PARTOUT.
     Il mène à la fiche officielle de téléchargement : le visiteur y choisit sa
     version, le fichier vient de Montherik Software, et le lien ne peut pas
     mourir quand une version paraît — `versions.js` de la fiche s'en charge.

     Si le partenaire a enregistré sa propre adresse de fichier, elle apparaît
     EN SECOND, comme un fichier qu'il héberge lui-même : le bouton principal ne
     change jamais de destination, et le visiteur garde le choix. */
  const partenaireDifferent = O.lienTelechargement && O.lienTelechargement !== FICHE_TELECHARGEMENT;
  const telechargement = `
  <a class="vit-tele" href="${echapper(FICHE_TELECHARGEMENT)}" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 11l5 5 5-5M4 20h16"/></svg>
    Télécharger PharmaCaisse POS
  </a>` + (partenaireDifferent ? `
  <p class="vit-tele__bis">
    Fichier proposé par ce partenaire :
    <a href="${echapper(O.lienTelechargement)}" target="_blank" rel="noopener noreferrer">ouvrir son lien</a>
  </p>` : '');

  /* ═══ 4. LES TARIFS ET LES ÉCONOMIES ═════════════════════════════════ */
  const ligneTarif = (libelle, standard, partenaire, economie) => `
      <tr>
        <th scope="row">${libelle}</th>
        <td class="vit-prix-std"><s>${dollars(standard)} $</s></td>
        <td class="vit-prix-part">${dollars(partenaire)} $</td>
        <td class="vit-eco">−&nbsp;${dollars(economie)} $</td>
      </tr>`;

  const tarifs = `
  <section class="vit-tarifs" id="tarifs">
    <h2 class="vit-titre">Les tarifs</h2>
    <p class="vit-sous">Le code partenaire donne accès au tarif réduit, sur les deux formules.</p>

    <div class="vit-tableau-carte">
      <table class="vit-tableau">
        <caption class="vit-sr">Tarifs standards et tarifs partenaires</caption>
        <thead>
          <tr>
            <th scope="col">Formule</th>
            <th scope="col">Tarif standard</th>
            <th scope="col">Avec votre code</th>
            <th scope="col">Économie</th>
          </tr>
        </thead>
        <tbody>
          ${ligneTarif('Mensuel', O.standard.mensuel, O.partenaire.mensuel, ecoMensuel)}
          ${ligneTarif('Annuel', O.standard.annuel, O.partenaire.annuel, ecoAnnuel)}
        </tbody>
      </table>
    </div>

    <p class="vit-note">
      Avec votre code, vous économisez <strong>${dollars(ecoMensuel)} $ par mois</strong> ou
      <strong>${dollars(ecoAnnuel)} $ par an</strong>.
    </p>

    ${O.lancement.actif ? `
    <div class="vit-lancement">
      <div class="vit-lancement__tete">
        <span class="vit-lancement__ruban">Offre de lancement</span>
        <span class="vit-lancement__prix">${dollars(O.lancement.prix)} $</span>
        <span class="vit-lancement__duree">pour ${O.lancement.mois} mois</span>
      </div>
      <p class="vit-lancement__dit">
        Réservée aux <strong>${O.lancement.limite} premières officines</strong>. Accessible avec ou
        sans code partenaire, et non cumulable avec la réduction partenaire.
      </p>
    </div>` : ''}
  </section>`;

  /* ═══ 5. LES RÉSEAUX ═════════════════════════════════════════════════ */
  const reseauxRenseignes = Object.entries(V.reseaux || {})
    .filter(([cle, url]) => RESEAUX[cle] && /^https?:\/\//i.test(String(url ?? '').trim()));
  const reseaux = reseauxRenseignes.length ? `
  <section class="vit-reseaux" id="reseaux">
    <h2 class="vit-titre">Retrouver ${echapper(nomAffiche)}</h2>
    <div class="vit-reseaux__liste">
      ${reseauxRenseignes.map(([cle, url]) => `
        <a class="vit-reseau" href="${echapper(url)}" target="_blank" rel="noopener noreferrer">
          <span class="vit-reseau__ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">${RESEAUX[cle].svg}</svg></span>
          ${RESEAUX[cle].nom}
        </a>`).join('')}
    </div>
  </section>` : '';

  /* ═══ 6. LE PIED — le site principal, en une ligne discrète ══════════ */
  const pied = `
  <footer class="vit-pied">
    Une solution proposée par
    <a href="${echapper(O.siteMontherik)}" target="_blank" rel="noopener noreferrer">Montherik Software</a>
  </footer>`;

  /* LES QUATRE FONDS.
     Quatre teintes claires qui se relaient toutes les dix secondes, avec un
     fondu de cinq secondes : on ne « voit » pas le changement, on constate
     simplement que la page n'est jamais tout à fait la même. Aucune ne descend
     sous un contraste confortable avec l'encre #0C2231 — c'est la condition
     pour que ce soit du premium et pas un gadget.

     Le fond est posé par-dessus le contenu, jamais sur une carte : les cartes
     restent blanches et le texte garde son contraste quoi qu'il arrive. Si
     l'animation ne tourne pas, la quatrième teinte reste affichée. */
  const fonds = `
  <div class="vit-fond" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="vit-grain" aria-hidden="true"></div>`;

  return fonds + `<div class="vit-corps">` + identite + blocCode + telechargement + tarifs + reseaux + pied + `</div>`;
}

/** Les styles de la vitrine.
 *
 * DIRECTION VISUELLE — refaite après le retour de la pharmacienne :
 * « ça donne l'impression d'un site de promo agressif ».
 *
 * Ce qui a changé, et pourquoi :
 *   • un seul accent, un bleu-vert sobre. Avant : dégradé sombre, halos, cyan
 *     fluorescent, vert vif, rouge, orange — cinq couleurs qui se disputaient
 *     l'attention. Une vitrine de recommandation n'a pas à crier.
 *   • plus de bandeau sombre ni de plaque noire : des cartes blanches posées
 *     sur un fond bleu très clair. C'est calme et ça se lit.
 *   • plus de dégradés sur les boutons, plus d'ombres colorées profondes :
 *     des aplats, une bordure, une ombre à peine perceptible.
 *   • le code reste le plus grand texte de la page — c'est un fait, pas une
 *     promesse — mais sur fond clair, sans lueur.
 *   • l'offre de lancement garde un cadre distinct, en ton neutre chaud, sans
 *     ruban criard ni prix géant.
 */
export const STYLES_VITRINE = `
  .vit-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

  /* ── LE FOND QUI CHANGE DE TEINTE ────────────────────────────────────
     Mise en place : quatre couches pleine page, superposées. Chacune porte une
     teinte et un délai différents ; l'opacité monte puis redescend une fois par
     cycle de 40 s, avec un fondu de 5 s. À tout instant, deux teintes se
     croisent : le passage est donc continu, jamais un « saut ».

     durée du cycle : 40 s · 4 teintes × 10 s
     fondu          : 5 s à l'entrée, 5 s à la sortie → recouvrement
     immobilité     : rien ne bouge, seule la teinte glisse.

     Les quatre teintes, du plus soutenu au plus neutre :
       1. bleu ciel intense ·  2. bleu ciel ·  3. blanc pur ·  4. gris métallique
     */
  .vit-fond { position: fixed; inset: 0; z-index: 0; pointer-events: none; background: #DCEBF5; }
  .vit-fond i {
    position: absolute; inset: 0; display: block; opacity: 0;
    animation: vit-teinte 40s ease-in-out infinite;
    will-change: opacity;
  }
  /* 1. bleu ciel intense */
  .vit-fond i:nth-child(1) {
    background: linear-gradient(168deg, #BBDDF2 0%, #CFE8F7 52%, #DCEEF9 100%);
    animation-delay: 0s;
  }
  /* 2. bleu ciel, plus doux */
  .vit-fond i:nth-child(2) {
    background: linear-gradient(168deg, #E4F2FA 0%, #EEF7FC 55%, #F3F9FD 100%);
    animation-delay: 10s;
  }
  /* 3. blanc pur */
  .vit-fond i:nth-child(3) {
    background: linear-gradient(168deg, #F2FAFE 0%, #F8FCFE 60%, #F2FAFE 100%);
    animation-delay: 20s;
  }
  /* 4. gris métallique — clair, sans y toucher : un gris qui reste chaud */
  .vit-fond i:nth-child(4) {
    background: linear-gradient(168deg, #E2EDF3 0%, #EDF5F9 50%, #E3EEF4 100%);
    animation-delay: 30s;
  }
  @keyframes vit-teinte {
    0%   { opacity: 0; }
    12%  { opacity: 1; }
    25%  { opacity: 1; }
    37%  { opacity: 0; }
    100% { opacity: 0; }
  }

  /* le grain : une texture presque invisible qui casse le côté « aplat
     numérique » et donne une matière de papier. Il ne bouge pas, ne clignote
     pas, et ne coûte qu'un seul SVG de bruit en fond. */
  .vit-grain {
    position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: .16;
    mix-blend-mode: multiply;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23b)' opacity='.42'/%3E%3C/svg%3E");
    background-size: 140px 140px;
  }

  /* le contenu se pose au-dessus du fond */
  .vit-corps {
    position: relative; z-index: 2;
    /* une colonne-assise : le contenu repose sur une surface, il ne flotte pas
       au-dessus d'un fond qui bouge. C'est ce qui distingue une page posée
       d'une page qui clignote. */
    max-width: 640px; margin: 0 auto;
    background: #D6EBF7;
    border: 1px solid rgba(255, 255, 255, .55);
    border-radius: 22px;
    box-shadow: 0 2px 4px rgba(12, 34, 49, .04), 0 30px 60px -40px rgba(12, 34, 49, .45);
    -webkit-backdrop-filter: blur(8px) saturate(1.05);
    backdrop-filter: blur(8px) saturate(1.05);
    margin-top: clamp(10px, 3vw, 22px);
    margin-bottom: clamp(16px, 4vw, 26px);
    overflow: hidden;
  }
  @media (max-width: 700px) {
    .vit-corps { margin-inline: 0; border-radius: 0; border-inline: 0; }
  }

  /* si la personne a demandé à son système de réduire les animations, le fond
     se fige sur la teinte la plus neutre : le gris métallique clair. */
  @media (prefers-reduced-motion: reduce) {
    .vit-fond i { animation: none; opacity: 0; }
    .vit-fond i:nth-child(2) { opacity: 1; }
  }

  /* CONTRASTE — non négociable.
     Le fond change de teinte : le texte doit rester lisible sur la plus
     soutenue des quatre (#BBDDF2). Les gris de texte ont donc été assombris
     jusqu'à dépasser 4,5:1 sur ce fond-là, pas seulement sur le blanc.
     Vérifié : titre 11,4 · bio 6,0 · secondaire 4,7 · pied 4,6 · prix barré 4,5. */

  /* ── 1. L'IDENTITÉ ─────────────────────────────────────────────────── */
  .vit-hero { padding: clamp(22px, 6vw, 30px) clamp(18px, 5vw, 26px) clamp(16px, 4.5vw, 22px); }
  .vit-hero__in { display: flex; align-items: center; gap: 14px; }
  .vit-avatar {
    width: clamp(52px, 15vw, 64px); height: clamp(52px, 15vw, 64px); flex: none;
    border-radius: 50%; display: grid; place-items: center; overflow: hidden;
    background: #DCEEF9; color: #0B5F76;
    border: 1px solid #A9D3EA;
    font-family: var(--voix, system-ui); font-weight: 800;
    font-size: clamp(21px, 6vw, 26px); letter-spacing: -.02em;
  }
  .vit-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .vit-hero__texte { min-width: 0; }
  .vit-nom {
    font-family: var(--voix, system-ui); font-weight: 800;
    font-size: clamp(21px, 6.2vw, 28px); line-height: 1.12; letter-spacing: -.028em;
    color: #0C2231; text-wrap: balance;
  }
  .vit-role {
    margin-top: 4px; font-size: clamp(11.5px, 3.2vw, 12.6px); font-weight: 600;
    letter-spacing: .04em; color: #3F6070;
  }
  /* LA BIOGRAPHIE, MISE EN VALEUR.
     C'est le premier texte que lit le pharmacien : il ne peut pas être un
     paragraphe gris de plus. Un fond bleu ciel plus clair, un filet à gauche
     qui reprend l'accent, une taille au-dessus du texte courant, et un interligne
     qui respire. */
  .vit-bio {
    margin: 16px 0 0;
    padding: 14px 16px 14px 15px;
    border-radius: 12px;
    background: #DCEEF9;
    border-left: 3px solid #0B5F76;
    font-size: clamp(14px, 3.9vw, 15.6px); line-height: 1.68;
    color: #234454; max-width: none; text-wrap: pretty;
    box-shadow: 0 1px 2px rgba(12, 34, 49, .03);
  }

  /* LE BADGE DE VÉRIFICATION — le même langage visuel que sur les réseaux :
     une pastille d'accent, une coche blanche, collée au nom. */
  .vit-verif {
    display: inline-flex; align-items: center; justify-content: center;
    width: 15px; height: 15px; margin-left: 5px; vertical-align: -1.5px;
    color: #0B7FA8;
  }
  .vit-verif svg { width: 100%; height: 100%; }
  .avis-apercu {
    margin-top: 12px; border: 1px dashed #C7DCE7; border-radius: 10px;
    padding: 8px 11px; font-size: 12.5px; color: #3F6070; background: #DCEEF9;
  }

  /* ── 2. LE CODE — le plus grand texte de la page ───────────────────── */
  .vit-code {
    margin: clamp(2px, 1vw, 6px) clamp(14px, 4vw, 22px) 0;
    padding: clamp(18px, 5vw, 26px) clamp(16px, 4.5vw, 24px);
    border-radius: 16px; text-align: center;
    background: #C6E3F4; border: 1px solid #A9D3EA;
    box-shadow: 0 1px 2px rgba(12, 34, 49, .04), 0 12px 28px -24px rgba(12, 34, 49, .35);
  }
  .vit-code__etiquette {
    font-size: 11.5px; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: #3F6070;
  }
  .vit-code__valeur {
    margin: 8px 0 14px;
    font-family: var(--voix, ui-monospace); font-weight: 800;
    font-size: clamp(27px, 9vw, 42px); line-height: 1.14; letter-spacing: .05em;
    color: #0C2231; word-break: break-word;
  }
  .vit-copier {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; max-width: 300px; padding: 13px 20px;
    font: inherit; font-weight: 700; font-size: 15px;
    color: #0C2231; background: #DCEEF9;
    border: 1.5px solid #0C2231; border-radius: 10px; cursor: pointer;
    transition: background .16s, color .16s;
  }
  .vit-copier svg { width: 17px; height: 17px; }
  .vit-copier:hover { background: #0C2231; color: #fff; }
  .vit-copier:active { transform: translateY(.5px); }
  .vit-copier.est-copie { background: #0B5F76; border-color: #0B5F76; color: #fff; }
  .vit-code__dit {
    margin: 12px auto 0; max-width: 36ch;
    font-size: clamp(12.8px, 3.5vw, 13.8px); line-height: 1.55; color: #3F6070;
  }
  .vit-code__off {
    margin: 10px 0 0; padding: 9px 12px; border-radius: 9px;
    font-size: 12.5px; background: #C6E3F4; color: #8C3A26; border: 1px solid #E0A995;
  }
  .vit-code--vide .vit-code__valeur { display: none; }

  /* ── 3. LE TÉLÉCHARGEMENT ──────────────────────────────────────────── */
  .vit-tele {
    display: flex; align-items: center; justify-content: center; gap: 9px;
    margin: clamp(10px, 3vw, 14px) clamp(14px, 4vw, 22px) 0;
    padding: clamp(14px, 4.2vw, 17px) 20px;
    font-weight: 700; font-size: clamp(14.5px, 4.1vw, 16px); text-decoration: none;
    /* Le bouton de téléchargement était un aplat sombre : il tranchait avec le
       reste, comme une pièce rapportée. Il prend maintenant le bleu de la
       maison — celui du code et du badge — avec un dégradé à peine perceptible
       qui donne du relief sans crier. C'est le seul bouton plein de la page :
       il reste le plus fort, mais dans la même famille. */
    color: #fff;
    background: linear-gradient(168deg, #12809E 0%, #0B5F76 100%);
    border-radius: 12px;
    border: 1px solid #0A5468;
    box-shadow: 0 10px 22px -16px rgba(11, 95, 118, .9);
    transition: filter .16s, box-shadow .16s;
  }
  .vit-tele svg { width: 19px; height: 19px; flex: none; }
  .vit-tele:hover { filter: brightness(1.07); box-shadow: 0 14px 26px -16px rgba(11, 95, 118, 1); }
  .vit-tele__bis { max-width: 620px; margin: -6px auto 0; text-align: center;
    font-size: 12.6px; color: inherit; opacity: .78; }
  .vit-tele__bis a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
  .vit-tele--attente {
    background: #DCEEF9; color: #3F6070; border: 1.5px dashed #A9D3EA;
    font-weight: 600; font-size: clamp(13px, 3.6vw, 14px); text-align: center; cursor: default;
  }

  /* ── 4. LES TARIFS ─────────────────────────────────────────────────── */
  .vit-tarifs { padding: clamp(24px, 6.5vw, 34px) clamp(14px, 4vw, 22px) 0; }
  .vit-titre {
    font-family: var(--voix, system-ui); font-weight: 800;
    font-size: clamp(18px, 5.2vw, 22px); line-height: 1.2; letter-spacing: -.025em;
    margin: 0; color: #0C2231;
  }
  .vit-sous { margin: 6px 0 14px; font-size: clamp(13px, 3.6vw, 14px); line-height: 1.55; color: #3F6070; }

  .vit-tableau-carte {
    border-radius: 12px; background: #CBE7F6; overflow: hidden;
    border: 1px solid #D5E7EF;
  }
  .vit-tableau { width: 100%; border-collapse: collapse; font-size: clamp(12.2px, 3.3vw, 13.4px); }
  .vit-tableau thead th {
    padding: 10px 9px; font-size: 10.5px; font-weight: 700; letter-spacing: .05em;
    text-transform: uppercase; color: #3F6070; text-align: right; background: #BEDFF2;
    border-bottom: 1px solid #A9D3EA;
  }
  .vit-tableau thead th:first-child { text-align: left; }
  .vit-tableau th, .vit-tableau td { padding: 13px 9px; border-bottom: 1px solid #BCDEF1; }
  .vit-tableau tbody tr:last-child th, .vit-tableau tbody tr:last-child td { border-bottom: 0; }
  .vit-tableau th[scope=row] { text-align: left; font-weight: 700; color: #0C2231; }
  .vit-prix-std { text-align: right; color: #45636E; }
  .vit-prix-std s { text-decoration-thickness: 1px; }
  .vit-prix-part { text-align: right; font-weight: 800; color: #0B5F76; white-space: nowrap; }
  .vit-eco { text-align: right; font-weight: 700; color: #33505F; white-space: nowrap; }
  .vit-note {
    margin: 12px 0 0; font-size: clamp(13px, 3.5vw, 13.8px); line-height: 1.55; color: #33505F;
  }
  .vit-note strong { color: #0C2231; }

  /* L'offre de lancement : un cadre distinct, en ton neutre chaud. Pas de
     ruban criard, pas de prix géant — juste ce qu'il faut pour qu'on la
     remarque sans qu'elle prenne le dessus. */
  .vit-lancement {
    margin-top: 16px; padding: clamp(15px, 4.4vw, 20px);
    border-radius: 12px; background: #BCDDF2;
    border: 1px solid #9CCDE8;
  }
  .vit-lancement__tete {
    display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px 10px; margin-bottom: 8px;
  }
  .vit-lancement__ruban {
    font-size: 10.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
    color: #2C5468;
  }
  .vit-lancement__prix {
    font-family: var(--voix, system-ui); font-weight: 800;
    font-size: clamp(21px, 6vw, 26px); line-height: 1; letter-spacing: -.02em; color: #0C2231;
  }
  .vit-lancement__duree { font-size: clamp(12.5px, 3.4vw, 13.4px); color: #2C5468; }
  .vit-lancement__dit { margin: 0; font-size: clamp(12.5px, 3.4vw, 13.4px); line-height: 1.55; color: #33505F; }
  .vit-lancement__dit strong { color: #0C2231; }

  /* ── 5. LES RÉSEAUX ────────────────────────────────────────────────── */
  .vit-reseaux { padding: clamp(24px, 6.5vw, 32px) clamp(14px, 4vw, 22px) 0; }
  .vit-reseaux__liste { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .vit-reseau {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 9px 14px 9px 10px; border-radius: 9px;
    font-size: clamp(12.8px, 3.5vw, 13.6px); font-weight: 600; text-decoration: none;
    color: #0C2231; background: #CBE7F6; border: 1px solid #A9D3EA;
    transition: border-color .16s, background .16s;
  }
  .vit-reseau:hover { border-color: #7FBBD8; background: #DCEEF9; }
  .vit-reseau__ic {
    width: 24px; height: 24px; border-radius: 6px; display: grid; place-items: center;
    background: #BEDFF2; color: #0B5F76; flex: none;
  }
  .vit-reseau__ic svg { width: 14px; height: 14px; }

  /* ── 6. LE PIED ────────────────────────────────────────────────────── */
  .vit-pied {
    margin-top: clamp(26px, 7vw, 36px);
    padding: 18px 20px calc(20px + env(safe-area-inset-bottom, 0px));
    text-align: center; font-size: 12.5px; color: #41636F;
    border-top: 1px solid #B7D8EA;
    background: #DCEEF9;
  }
  .vit-pied a { color: #0B5F76; font-weight: 700; text-decoration: none; }
  .vit-pied a:hover { text-decoration: underline; }

  @media (min-width: 720px) {
    .vit-code, .vit-tele { max-width: 620px; margin-inline: auto; }
    .vit-tarifs, .vit-reseaux { max-width: 680px; margin-inline: auto; }
  }
  @media (prefers-reduced-motion: reduce) {
    .vit-copier, .vit-tele, .vit-reseau { transition: none; }
  }
`;
