// Séance 3 – Atelier 1, étape 3 : un calcul long bloque la boucle d'événements.
//   node seance-3/bloquant.js
//
// 1. Le message s'affiche au bout d'environ 3000 ms, pas 500 ms. Le minuteur est prêt à 500 ms,
//    mais son rappel attend dans la file des tâches : la boucle d'événements ne l'exécute que
//    quand la pile d'appels est vide, donc après le calcul de 3 secondes.
// 2. Dans une page web, la page serait figée pendant 3 secondes : aucun clic, aucun affichage,
//    aucune réponse réseau ne serait traité.

const debut = Date.now();
const depuis = () => `${Date.now() - debut} ms`;

setTimeout(() => console.log(`⏰ Message prévu à 500 ms… affiché à ${depuis()}`), 500);

console.log("Début d'un calcul de 3 secondes…");
while (Date.now() - debut < 3000) {
  // on « travaille » : la pile d'appels n'est jamais vide
}
console.log(`Calcul fini à ${depuis()}`);
