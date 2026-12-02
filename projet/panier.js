// Mini-projet – Partie A : le panier et les statistiques (sous-module 1).
// Règles : pas de var ; aucune fonction ne modifie les données qu'elle reçoit.

// A1. Une Map id → plat
export function indexerCarte(plats) {
  return new Map(plats.map((plat) => [plat.id, plat]));
}

// A2. Nouveau panier avec la ligne ajoutée. Si le plat y est déjà, sa quantité augmente.
// Lance une erreur "Quantité invalide" si quantite n'est pas un entier ≥ 1.
export function ajouterLigne(panier, platId, quantite) {
  if (!Number.isInteger(quantite) || quantite < 1) {
    throw new Error("Quantité invalide");
  }
  const copie = panier.map((ligne) => ({ ...ligne }));
  const ligne = copie.find((item) => item.platId === platId);
  if (ligne) {
    ligne.quantite += quantite;
  } else {
    copie.push({ platId, quantite });
  }
  return copie;
}

// A3. Nouveau panier sans la ligne de ce plat
export function retirerLigne(panier, platId) {
  return panier
    .filter((ligne) => ligne.platId !== platId)
    .map((ligne) => ({ ...ligne }));
}

// A4. { lignes: [{ nom, quantite, sousTotal }], total, nombreArticles }
export function resumePanier(panier, index) {
  const lignes = panier.map((ligne) => {
    const plat = index.get(ligne.platId);
    return {
      nom: plat.nom,
      quantite: ligne.quantite,
      sousTotal: plat.prix * ligne.quantite,
    };
  });
  return {
    lignes,
    total: lignes.reduce((total, ligne) => total + ligne.sousTotal, 0),
    nombreArticles: lignes.reduce((total, ligne) => total + ligne.quantite, 0),
  };
}

// A5. Renvoie une fonction qui renvoie "CJD-001", puis "CJD-002"… (prefixe = "CJD")
export function creerGenerateurReference(prefixe) {
  let numero = 0;
  return () => {
    numero++;
    return `${prefixe}-${String(numero).padStart(3, "0")}`;
  };
}

// A6. { chiffreAffaires, clients, ventesParPlat }
//   chiffreAffaires : total des commandes LIVRÉES
//   clients : Set de tous les clients
//   ventesParPlat : Map nom du plat → quantité vendue (commandes livrées)
export function statistiques(commandes, plats) {
  const index = indexerCarte(plats);
  const livrees = commandes.filter((commande) => commande.statut === "livree");
  const clients = new Set(commandes.map((commande) => commande.client));
  const ventesParPlat = new Map();
  let chiffreAffaires = 0;
  for (const commande of livrees) {
    for (const ligne of commande.lignes) {
      const plat = index.get(ligne.platId);
      if (!plat) continue;
      chiffreAffaires += plat.prix * ligne.quantite;
      ventesParPlat.set(plat.nom, (ventesParPlat.get(plat.nom) ?? 0) + ligne.quantite);
    }
  }
  return { chiffreAffaires, clients, ventesParPlat };
}
