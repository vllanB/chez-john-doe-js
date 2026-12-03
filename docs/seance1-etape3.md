Code 1 : Chez John Doe
Code 2 : Erreur - total is not defined
Code 3 : Abidjan
Code 4 : Erreur - message is not defined
Code 5 : Bissap, puis Garba
Code 6 : Erreur - Cannot access 'quantite' before initialization
Code 7 : 10
Code 8 : var : 4 trois fois ; let : 1, 2, 3

Atelier 1 : prévoir la portée (seance-1/portee.js)

| N° | Ma prévision | Pourquoi | Juste ? |
|----|--------------|----------|---------|
| 1 | Chez John Doe | afficher() voit restaurant dans le bloc qui l'entoure. | Oui |
| 2 | Erreur : total is not defined | total n'existe que dans calculer(). | Oui |
| 3 | Abidjan | Portée lexicale : afficherVille voit la ville où elle est écrite, pas celle de livrer. | Oui |
| 4 | Erreur : message is not defined | message n'existe que dans le bloc du if. | Oui |
| 5 | Bissap puis Garba | La variable la plus proche masque l'autre. Dehors, boisson reste Garba. | Oui |
| 6 | Erreur : Cannot access 'quantite' before initialization | Avec let, on ne peut pas l'utiliser avant sa déclaration. | Oui |
| 7 | 10 | interieure voit n de exterieure : 5 * 2. | Oui |
| 8 | var : 4 trois fois, puis let : 1, 2, 3 | var n'a qu'une variable i, qui vaut 4 à la fin. let crée un j par tour. | Oui |.