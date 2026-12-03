// Séance 3 – Atelier 1 : dans quel ordre ?
// Écrivez votre prévision pour chaque code AVANT de lancer :
//   node seance-3/ordre.js
// (Chaque code est isolé : le suivant ne commence que lorsque le précédent est complètement fini.)

import { pause } from "../outils/verifier.js";
const log = (texte) => console.log("  " + texte);

// Règle pratique : 1) le code synchrone, 2) les suites de promesses (then, après await), 3) les minuteurs.

// ---------- Code 1 ----------
// Prévision / résultat : A D C B
// A et D sont synchrones. Le then va dans les microtâches (C), le setTimeout dans les tâches (B), en dernier.
function code1() {
  log("A");
  setTimeout(() => log("B"), 0);
  Promise.resolve().then(() => log("C"));
  log("D");
}

// ---------- Code 2 ----------
// Prévision / résultat : 1 3 2
// 1 et 3 sont synchrones. Même avec 0 ms, le setTimeout passe après le code synchrone.
function code2() {
  log("1");
  setTimeout(() => log("2"), 0);
  log("3");
}

// ---------- Code 3 ----------
// Prévision / résultat : début fin then 1 then 2
// début et fin sont synchrones. Puis les suites de promesses : then 1, puis then 2,
// car le deuxième then attend la promesse renvoyée par le premier.
function code3() {
  log("début");
  Promise.resolve()
    .then(() => log("then 1"))
    .then(() => log("then 2"));
  log("fin");
}

// ---------- Code 4 ----------
// Prévision / résultat : avant f1 après f2
// Le code d'une fonction async est synchrone jusqu'au premier await (f1).
// await met en pause la fonction, pas le programme : « après » s'affiche, puis f2 (code après await).
function code4() {
  async function f() {
    log("f1");
    await null;
    log("f2");
  }
  log("avant");
  f();
  log("après");
}

// ---------- Code 5 ----------
// Prévision / résultat : X Y Z
// f ne contient aucun await : tout son code s'exécute tout de suite, de façon synchrone.
function code5() {
  async function f() {
    log("Y");
  }
  log("X");
  f();
  log("Z");
}

// ---------- Code 6 ----------
// Prévision / résultat : go fini await timeout 0 timeout 100
// go et fini sont synchrones. « await » est une suite de promesse (microtâche).
// Puis les minuteurs dans l'ordre où ils sont prêts : 0 ms avant 100 ms.
function code6() {
  setTimeout(() => log("timeout 100"), 100);
  setTimeout(() => log("timeout 0"), 0);
  (async () => {
    log("go");
    await Promise.resolve();
    log("await");
  })();
  log("fini");
}

// ---------- Exécution : ne pas modifier ----------
for (const [numero, code] of [code1, code2, code3, code4, code5, code6].entries()) {
  console.log(`\n--- Code ${numero + 1} ---`);
  code();
  await pause(300);
}
