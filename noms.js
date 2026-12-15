/**
 * MONTHERIK PARTNER — deux fonctions pures, utilisées des deux côtés.
 *
 * `stockage.js` (serveur) importe ce fichier ; les pages le chargent aussi.
 * Il n'y a donc qu'une seule définition de l'adresse d'une vitrine et de la
 * forme d'un jeton — pas deux qui dériveraient.
 */

/** Un jeton aléatoire. `crypto.getRandomValues` existe dans le navigateur comme
 *  dans Node 18+ ; on ne dépend d'aucun module. */
function octetsAleatoires(n) {
  const o = new Uint8Array(n);
  crypto.getRandomValues(o);
  return o;
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function jeton(n = 20) {
  /* sans dépendance : les octets viennent du générateur du système */
  return [...octetsAleatoires(n)].map((o) => ALPHABET[o % ALPHABET.length]).join('');
}

/**
 * L'adresse de la vitrine, tirée du nom de marque.
 * Elle doit rester lisible et unique : deux « Pharmacie du Centre » ne peuvent
 * pas prétendre au même lien.
 */
export function fabriquerSlug(nom, prises = []) {
  const base = String(nom ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'partenaire';
  if (!prises.includes(base)) return base;
  for (let i = 2; i < 500; i++) {
    const essai = `${base}-${i}`;
    if (!prises.includes(essai)) return essai;
  }
  return `${base}-${jeton(3)}`;
}

