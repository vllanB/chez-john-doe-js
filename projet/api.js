// Mini-projet – Partie B : les appels au serveur (sous-module 2).
// Le serveur du kit doit tourner : node serveur/serveur.js

import { API, ErreurHttp, obtenirJSON } from "../outils/api.js";
import { pause } from "../outils/verifier.js";

export { API, ErreurHttp };

// B1. obtenirJSON avec : délai maximum PAR ESSAI, nouvelles tentatives bornées (erreurs passagères
// seulement, délai qui double), et annulation par « signal ». « options » est transmis à fetch.
export async function obtenirRobuste(url, { delai = 2000, tentatives = 3, signal, options = {} } = {}) {
  let attente = 200;
  for (let essai = 1; essai <= tentatives; essai++) {
    if (signal?.aborted) throw signal.reason;
    const timeout = AbortSignal.timeout(delai);
    const combinaison = signal ? AbortSignal.any([signal, timeout]) : timeout;
    try {
      return await obtenirJSON(url, { ...options, signal: combinaison });
    } catch (erreur) {
      if (signal?.aborted || erreur.name === "AbortError") throw erreur;
      const passagere =
        erreur.name === "TimeoutError" ||
        erreur.name === "TypeError" ||
        (erreur instanceof ErreurHttp &&
          [429, 502, 503, 504].includes(erreur.statut));
      if (!passagere || essai === tentatives) throw erreur;
      await pause(attente, { signal });
      attente *= 2;
    }
  }
}

// B2. Charge EN MÊME TEMPS la carte et les commandes, puis le stock des plats disponibles
// par lots de 4. Une partie en échec ne doit pas empêcher le reste.
// Renvoie { plats, commandes, stocks, erreurs } :
//   plats / commandes : tableaux, ou null en cas d'échec
//   stocks : Map platId → quantité (vide si la carte n'a pas pu être chargée)
//   erreurs : tableau des messages d'erreur
export async function chargerTableauDeBord() {
  const [carte, commandes] = await Promise.allSettled([
    obtenirJSON(`${API}/plats`),
    obtenirJSON(`${API}/commandes`),
  ]);
  const plats = carte.status === "fulfilled" ? carte.value : null;
  const listeCommandes = commandes.status === "fulfilled" ? commandes.value : null;
  const erreurs = [];
  if (carte.status === "rejected") erreurs.push(carte.reason.message);
  if (commandes.status === "rejected") erreurs.push(commandes.reason.message);

  const stocks = new Map();
  if (plats) {
    const disponibles = plats.filter((plat) => plat.disponible);
    for (let i = 0; i < disponibles.length; i += 4) {
      const lot = disponibles.slice(i, i + 4);
      const resultats = await Promise.allSettled(
        lot.map((plat) => obtenirJSON(`${API}/stock/${plat.id}`)),
      );
      for (const resultat of resultats) {
        if (resultat.status === "fulfilled") {
          stocks.set(resultat.value.platId, resultat.value.quantite);
        } else {
          erreurs.push(resultat.reason.message);
        }
      }
    }
  }
  return { plats, commandes: listeCommandes, stocks, erreurs };
}

// B3. Envoie la commande en POST (UNE seule tentative : on ne réessaie pas un POST).
// panier = [{ platId, quantite }]. Renvoie la commande créée ; en cas de refus, l'ErreurHttp
// (avec ses details) doit remonter.
export async function envoyerCommande(client, panier) {
  return obtenirJSON(`${API}/commandes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client, lignes: panier }),
  });
}

// B4. Renvoie rechercher(texte) : annule la recherche précédente, délai maximum de 3 s,
// renvoie le tableau des résultats.
export function creerRecherche() {
  let controleur = null;
  return async (texte) => {
    controleur?.abort();
    controleur = new AbortController();
    const timeout = AbortSignal.timeout(3000);
    const signal = AbortSignal.any([controleur.signal, timeout]);
    const data = await obtenirJSON(
      `${API}/recherche?q=${encodeURIComponent(texte)}`,
      { signal },
    );
    return data.resultats;
  };
}
