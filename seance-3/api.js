// Séance 3 – Atelier 3 : appeler le serveur de Chez John Doe.
// Le serveur doit tourner dans un autre terminal : node serveur/serveur.js
//   node seance-3/api.js

const API = "http://localhost:3000/api";

// ---------- Étape 3 : une erreur HTTP qui garde son statut ----------
class ErreurHttp extends Error {
  constructor(statut, message, details = []) {
    super(message);
    this.name = "ErreurHttp";
    this.statut = statut;
    this.details = details;
  }
}

// ---------- Étape 2 : fetch + vérification de reponse.ok ----------
async function obtenirJSON(url, options) {
  const reponse = await fetch(url, options); // erreur réseau → rompue ici
  if (!reponse.ok) {
    throw new ErreurHttp(reponse.status, `Erreur HTTP ${reponse.status} pour ${url}`); // erreur HTTP
  }
  return reponse.json(); // erreur JSON → rompue ici
}

// Q4 – Les 4 adresses :
// | Adresse                          | Type d'erreur | Message affiché                                                  |
// | /api/plats/ZZZ                   | HTTP (404)    | ErreurHttp : Erreur HTTP 404 pour http://localhost:3000/api/plats/ZZZ |
// | /api/erreur                      | HTTP (500)    | ErreurHttp : Erreur HTTP 500 pour http://localhost:3000/api/erreur    |
// | /api/pas-du-json                 | JSON          | SyntaxError : Unexpected token '<', "<html><bod"... is not valid JSON |
// | http://localhost:3999/api/plats  | Réseau        | TypeError : fetch failed                                         |
// Pour le 404 et le 500, la promesse de fetch est TENUE : c'est le test if (!reponse.ok) qui lance l'erreur.

// ---------- Étape 1 : la carte ----------
async function lireCarte() {
  const plats = await obtenirJSON(`${API}/plats`);
  return plats;
}

// ---------- Étape 3 : un message clair pour chaque erreur ----------
function messagePourUtilisateur(erreur) {
  if (erreur instanceof ErreurHttp && erreur.statut === 404) return "Plat introuvable";
  if (erreur instanceof ErreurHttp && erreur.statut >= 500) return "Le service a un problème, réessayez plus tard";
  if (erreur instanceof SyntaxError) return "Réponse illisible du serveur";
  if (erreur instanceof TypeError) return "Impossible de joindre le serveur";
  return erreur.message;
}

// ---------- Étape 4 : envoyer une commande en POST ----------
// Q8 – Commande invalide (plat P04) : le serveur renvoie le statut 400 (données invalides).
// details contient : « lignes[0] : Foutou sauce graine n'est pas disponible ».
// Une commande valide renvoie le statut 201 et la commande créée.
async function passerCommande(client, lignes) {
  const url = `${API}/commandes`;
  const reponse = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client, lignes }),
  });
  const corps = await reponse.json(); // le serveur répond en JSON, même en cas de 400
  if (!reponse.ok) {
    // la liste des problèmes est dans le corps de la réponse (details)
    throw new ErreurHttp(reponse.status, `Erreur HTTP ${reponse.status} pour ${url}`, corps.details);
  }
  return corps; // la commande créée (statut 201)
}

// ---------- Exécution : ne pas modifier ----------
console.log("\nÉtape 1 – la carte");
try {
  const plats = await lireCarte();
  console.log("  Plats disponibles :", plats?.filter((p) => p.disponible).map((p) => p.nom).join(", "));
} catch (erreur) {
  console.log("  ❌", erreur.message);
}

console.log("\nÉtapes 2 et 3 – les erreurs");
for (const url of [`${API}/plats/ZZZ`, `${API}/erreur`, `${API}/pas-du-json`, "http://localhost:3999/api/plats"]) {
  try {
    const donnees = await obtenirJSON(url);
    console.log(`  ${url}\n     → pas d'erreur ?!`, donnees);
  } catch (erreur) {
    console.log(`  ${url}\n     → ${erreur.name} : ${erreur.message}\n     → pour l'utilisateur : ${messagePourUtilisateur(erreur)}`);
  }
}

console.log("\nÉtape 4 – les commandes");
try {
  const commande = await passerCommande("Koffi", [{ platId: "P01", quantite: 2 }]);
  console.log("  ✅ Commande créée :", commande);
} catch (erreur) {
  console.log("  ❌", erreur.message, erreur.details ?? "");
}
try {
  await passerCommande("Koffi", [{ platId: "P04", quantite: 1 }]);
  console.log("  ?! La commande invalide a été acceptée");
} catch (erreur) {
  console.log(`  Commande refusée (statut ${erreur.statut}) :`, erreur.message);
  for (const detail of erreur.details ?? []) console.log("     -", detail);
}
