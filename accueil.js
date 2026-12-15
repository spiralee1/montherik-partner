
import {
  catalogue, genererCode, creerVitrine, copier, toast, logoHtml, echapper
} from './api-client.js';
import { BIO_PAR_DEFAUT } from './rendu-vitrine.js';

const $ = (s) => document.querySelector(s);
let CAT = null;
let CODE = null;

/* LA BIOGRAPHIE, PROPOSÉE DÉJÀ ÉCRITE.
   Le partenaire n'a pas à inventer trois phrases pour ouvrir sa vitrine. On
   lui donne un texte juste, qu'il garde ou qu'il remplace — et il le voit,
   au lieu de lire une note d'aide qui le décrit. Le texte vient de
   `rendu-vitrine.js` : c'est exactement celui que la vitrine afficherait de
   toute façon si le champ restait vide. Une seule source, donc pas de
   divergence possible. */
function preremplirBiographie() {
  const champ = $('#description');
  if (champ && !champ.value.trim()) champ.value = BIO_PAR_DEFAUT;
}
let MINUTEUR = null;

const form = $('#form');
const champWa = $('#whatsapp');

/* ── le catalogue ─────────────────────────────────────────────────────── */

CAT = await catalogue();
const CH = CAT.champs;
const champsChoix = {};

function afficherErreur(cle, message) {
  const z = document.querySelector(`[data-erreur="${cle}"]`);
  if (!z) return;
  z.textContent = message || '';
  z.classList.toggle('cache', !message);
  const champ = document.getElementById(cle);
  if (champ) champ.setAttribute('aria-invalid', message ? 'true' : 'false');
}

/* ── génération du code dès que le numéro est validé ────────────────────
   Le formulaire vit désormais sur creer-vitrine.html : sur cette page, ces
   éléments peuvent être absents — tout est gardé. */

if (champWa) champWa.addEventListener('input', () => {
  clearTimeout(MINUTEUR);
  const valeur = champWa.value.trim();
  CODE = null;
  $('#bloc-code').classList.add('cache');
  afficherErreur('whatsapp', '');
  if (valeur.replace(/\D/g, '').length < 10) return;
  MINUTEUR = setTimeout(async () => {
    try {
      const r = await genererCode(valeur, $('#pays').value.trim());
      CODE = r.code;
      $('#valeur-code').textContent = r.code.replace(/(.{4})(?=.)/g, '$1 ');
      $('#num-code').textContent = `Ce code encode votre numéro +${r.numero}.`;
      $('#bloc-code').classList.remove('cache');
      $('#btn-copier-code').onclick = () => copier(r.code, 'Code copié.');
      afficherErreur('whatsapp', '');
    } catch (e) {
      CODE = null;
      $('#bloc-code').classList.add('cache');
      afficherErreur('whatsapp', e.corps?.message || e.message);
    }
  }, 900);
});

/* ── LES MOYENS DE PAIEMENT ONT ÉTÉ RETIRÉS ───────────────────────────────
   La pharmacienne a demandé la suppression complète de « Où recevez-vous
   l'argent ? » et de toutes ses modalités. Le bloc decases, la liste par région,
   les champs de numéro et le moyen libre ne sont donc plus rendus. Le paiement
   se règle directement entre la pharmacie et le partenaire. */

/* ── soumission ───────────────────────────────────────────────────────── */

if (form) form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  document.querySelectorAll('[data-erreur]').forEach((z) => {
    z.textContent = '';
    z.classList.add('cache');
  });

  const donnees = {
    marque: $('#marque').value.trim(),
    nomAffiche: $('#nomAffiche').value.trim(),
    description: $('#description').value.trim(),
    representant: $('#representant').value.trim(),
    pays: $('#pays').value.trim(),
    whatsapp: champWa.value.trim(),
    reseaux: Object.fromEntries(
      [...document.querySelectorAll('[data-reseau]')].map((i) => [i.dataset.reseau, i.value.trim()])
    )
  };

  const btn = $('#btn-creer');
  btn.disabled = true;
  btn.textContent = 'Création…';
  try {
    const r = await creerVitrine(donnees);
    afficherResultat(r);
    form.classList.add('cache');
    $('#resultat').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    if (e.erreurs) {
      for (const [cle, msg] of Object.entries(e.erreurs)) afficherErreur(cle, msg);
      toast('Quelques champs sont à corriger.');
    } else {
      toast(e.message || 'La création a échoué.');
    }
    btn.disabled = false;
    btn.textContent = 'Créer ma vitrine';
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   L'ÉCRAN DE SORTIE

   Trois exigences, dans cet ordre :

   1. Le partenaire repart avec LE LIEN de sa vitrine. C'est ce lien qu'il
      colle dans la bio de son réseau social. Il est donc en tête, en gros,
      avec un bouton qui le copie et un bouton qui partage directement
      (feuille de partage du téléphone quand elle existe).

   2. La plateforme disparaît. Une fois la vitrine créée, l'en-tête, le
      formulaire, le pied : tout s'efface. Il ne reste que cet écran.

   3. La touche « retour » ne ramène pas au formulaire. On réécrit l'entrée
      d'historique, puis on pose une barrière : chaque tentative de retour
      repousse d'une entrée. Le partenaire ne peut pas « annuler » sa création
      par inadvertance — et s'il revient vraiment, il retombe sur sa vitrine,
      pas sur un formulaire vide.
   ═══════════════════════════════════════════════════════════════════════════ */

function afficherResultat(r) {
  /* 1 — la plateforme s'efface */
  for (const el of document.querySelectorAll('[data-plateforme]')) el.remove();
  document.getElementById('plateforme')?.remove();
  document.getElementById('sortie')?.classList.remove('cache');
  document.body.classList.add('est-sorti');

  /* 2 — l'historique ne doit plus revenir en arrière */
  const lien = r.lien;
  try {
    history.replaceState({ vitrine: r.slug }, '', location.pathname + location.search);
    history.pushState({ vitrine: r.slug, barriere: true }, '', location.pathname + location.search);
    window.addEventListener('popstate', () => {
      /* on repousse : le partenaire reste sur sa vitrine */
      history.pushState({ vitrine: r.slug, barriere: true }, '', location.pathname + location.search);
      toast('Votre vitrine est créée. Son lien est sur cette page.');
    });
  } catch {
    /* un navigateur qui refuse l'API d'historique ne doit pas casser l'écran */
  }

  /* 3 — l'écran lui-même */
  const z = document.getElementById('sortie-contenu');
  const peutPartager = typeof navigator !== 'undefined' && !!navigator.share;
  z.innerHTML = `
    <div class="sortie__sceau" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
    </div>
    <h1 class="sortie__titre">Votre vitrine est en ligne</h1>
    <p class="sortie__sous">
      Copiez ce lien et collez-le dans la biographie de vos réseaux sociaux.
      C’est par lui que vos abonnés arriveront sur votre vitrine, avec votre code.
    </p>

    <div class="sortie__lien">
      <div class="sortie__lien-etiquette">Le lien de votre vitrine</div>
      <div class="sortie__lien-valeur" id="r-lien">${echapper(lien)}</div>
      <div class="sortie__actions">
        <button class="bouton bouton--plein" id="r-copier-lien">Copier le lien</button>
        ${peutPartager ? '<button class="bouton bouton--ligne" id="r-partager">Partager</button>' : ''}
        <a class="bouton bouton--ligne" id="r-ouvrir" target="_blank" rel="noopener">Voir ma vitrine</a>
      </div>
    </div>

    <div class="sortie__code">
      <div class="sortie__code-etiquette">Votre code partenaire</div>
      <div class="sortie__code-valeur">${echapper(r.code.replace(/(.{4})(?=.)/g, '$1 '))}</div>
      <button class="bouton bouton--ligne bouton--petit" id="r-copier-code">Copier mon code</button>
    </div>

    <div class="sortie__prive">
      <div class="sortie__prive-titre">Votre lien privé de modification</div>
      <p class="sortie__prive-dit">
        <strong>Copiez-le maintenant : il ne sera plus jamais affiché.</strong>
        Il permet de corriger votre vitrine plus tard, sans compte ni mot de passe.
        Il vaut une clé : ne le publiez pas.
      </p>
      <div class="sortie__lien-valeur sortie__lien-valeur--petit" id="r-prive">${echapper(r.lienModification)}</div>
      <button class="bouton bouton--ligne bouton--petit" id="r-copier-prive">Copier mon lien privé</button>
    </div>

    <p class="sortie__note">${echapper(r.avertissement || '')}</p>
  `;

  document.getElementById('r-ouvrir').href = lien;
  document.getElementById('r-copier-lien').onclick = () => copier(lien, 'Lien copié.');
  document.getElementById('r-copier-code').onclick = () => copier(r.code, 'Code copié.');
  document.getElementById('r-copier-prive').onclick = () => copier(r.lienModification, 'Lien privé copié.');

  const partager = document.getElementById('r-partager');
  if (partager) {
    partager.onclick = async () => {
      try {
        await navigator.share({
          title: 'Ma vitrine PharmaCaisse POS',
          text: 'Découvrez PharmaCaisse POS et profitez du tarif partenaire avec mon code.',
          url: lien
        });
      } catch {
        /* partage annulé : ce n'est pas une erreur à signaler */
      }
    };
  }

  /* on remonte en haut : l'écran se lit depuis son titre */
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ═══════════════════════════════════════════════════════════════════════════
   L'APPARITION AU DÉFILEMENT — ET LA GARANTIE QUE LE TEXTE S'AFFICHE TOUJOURS

   Le défaut qu'on vient de corriger : les éléments marqués `data-monter`
   démarrent à `opacity: 0` et attendent la classe `.vu`. Rien dans ce script
   ne la posait — 40 blocs de la page, dont le titre, restaient donc
   invisibles. La page était là, le texte absent.

   Deux leçons, appliquées ici :

   1. On observe la SECTION, pas l'élément. Un élément déjà masqué n'a aucune
      surface d'intersection : l'observateur ne le verrait jamais arriver.
   2. Un filet de sécurité : si quoi que ce soit empêche l'observateur de
      fonctionner (vieille machine, économie d'énergie, erreur ailleurs),
      TOUT est révélé. Mieux vaut une page sans animation qu'une page vide.
   ═══════════════════════════════════════════════════════════════════════════ */

/* L'animation ne s'arme que si ce script s'exécute réellement : la classe est
   posée ici, jamais dans le HTML. Si le fichier ne se charge pas, la page
   reste lisible — c'est la règle. */
document.documentElement.classList.add('js-anim');

function revelerTout() {
  for (const el of document.querySelectorAll('[data-monter]')) el.classList.add('vu');
}

try {
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aReveler = [...document.querySelectorAll('[data-monter]')];

  /* on regroupe par section : c'est la section qui est observée */
  const groupes = new Map();
  for (const el of aReveler) {
    const section = el.closest('section, .entree, footer') || el.parentElement;
    if (!groupes.has(section)) groupes.set(section, []);
    groupes.get(section).push(el);
  }

  function reveler(el) {
    const rang = Number(el.getAttribute('data-rang') || 0);
    el.style.setProperty('--retard', rang * 90 + 'ms');
    el.classList.add('vu');
  }

  /* le premier écran entre tout de suite, en cascade */
  const premier = [...document.querySelectorAll('.entree [data-monter]')];
  premier.forEach((el, i) => {
    el.style.setProperty('--retard', 120 + i * 110 + 'ms');
    requestAnimationFrame(() => el.classList.add('vu'));
  });

  if (calme || !('IntersectionObserver' in window)) {
    revelerTout();
  } else {
    const obs = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) {
          if (!e.isIntersecting) continue;
          for (const el of groupes.get(e.target) || []) reveler(el);
          obs.unobserve(e.target);
        }
      },
      { rootMargin: '12% 0px 6% 0px', threshold: 0 }
    );
    for (const section of groupes.keys()) obs.observe(section);
  }

  /* filet de sécurité : même si l'observateur n'a rien révélé (section jamais
     intersectée, onglet en arrière-plan, navigateur capricieux), tout devient
     lisible au bout de deux secondes. Le texte ne dépend d'aucune animation. */
  setTimeout(revelerTout, 2000);

  /* l'en-tête se pose au défilement, et le menu de téléphone s'ouvre */
  const barre = document.querySelector('.barre');
  const entete = document.querySelector('.entete-site');
  const poser = () => {
    if (barre) barre.classList.toggle('barre--posee', window.scrollY > 24);
    /* le sommaire s'efface quand on descend : il ne mange pas l'écran, mais
       revient au survol (voir le CSS) */
    if (entete) entete.classList.toggle('entete-site--pose', window.scrollY > 220);
  };
  poser();
  window.addEventListener('scroll', poser, { passive: true });

  const burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const ouvert = document.body.classList.toggle('menu-ouvert');
      burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    for (const lien of document.querySelectorAll('.panneau a')) {
      lien.addEventListener('click', () => {
        document.body.classList.remove('menu-ouvert');
        burger.setAttribute('aria-expanded', 'false');
      });
    }
  }
} catch (erreur) {
  /* aucune raison de laisser la page vide à cause d'une animation */
  console.error('Apparition au défilement désactivée :', erreur);
  revelerTout();
}

/* ─────────────────────────────────────────────────────────────────────────
   LE DÉMARRAGE

   On remplit la biographie dès que le document est prêt. Si le champ n'existe
   pas (autre page, autre version), la fonction ne fait rien : aucune erreur.
   ───────────────────────────────────────────────────────────────────────── */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', preremplirBiographie, { once: true });
} else {
  preremplirBiographie();
}
