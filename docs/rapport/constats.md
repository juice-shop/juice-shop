# Tableau des constats

## Chiffres avant correction

- Semgrep (local, regles JavaScript) : 18 failles
- Gitleaks (historique complet) : 217 secrets sur 21 426 commits (189 dans les tests, 28 dans le code de l'application)
- Trivy (bibliotheques) : 35
alertes
- Trivy (image Docker) : TOTAL failles (HIGH : Y, CRITICAL : Z)
## Constats

| N° | Outil | Type de faille | Fichier | Criticité | OWASP | Décision |
|---|---|---|---|---|---|---|
| 1 | Semgrep | Listage public des journaux | server.ts (l. 304) | Élevée | A01 | À corriger |
| 2 | Gitleaks | Clé privée de signature des jetons (JWT) en dur | lib/insecurity.js | Critique | A04 | À corriger |
| 3 | Gitleaks | Mot de passe en dur dans la connexion | routes/login.ts | Élevée | A07 | À corriger |
| 4 | Gitleaks | Clé privée dans le code Terraform | terraform/networking.tf | Élevée | A02 | À corriger |
| 5 | Gitleaks | Jeton CI resté dans l'historique (2014) | .travis.yml | Moyenne | A02 | Révoquer le jeton |
| 6 | Gitleaks | 189 secrets de test | test/, cypress/, *.spec.ts | Faible | — | Risque accepté (données de test) |
| 7 | Semgrep | Execution de code a distance via eval() sur le nom d'utilisateur | routes/userProfile.ts (l. 65) | Critique | A05 | A corriger (semaine 3) |
| 8 | Trivy | Bibliotheque jsonwebtoken : contournement de la verification des jetons | package-lock.json | Critique | A03 | A etudier (semaine 3) |
| 9 | Trivy | Bibliotheque marsdb : injection de commande | package-lock.json | Critique | A03 | A etudier |
| 10 | Trivy | Bibliotheque lodash : pollution de prototype | package-lock.json | Critique | A03 | A etudier |
| 11 | ZAP | En-tete Content-Security-Policy absent (risque XSS accru) | Toutes les pages | Moyenne | A02 | A corriger (semaine 3) |
| 12 | ZAP | Configuration CORS trop ouverte | Toutes les pages | Moyenne | A02 | Recommandation |
| 13 | ZAP | Dossier /ftp accessible publiquement (fichiers internes, sauvegardes) | /ftp | Elevee | A01 | A corriger |
| 14 | ZAP | En-tete Cross-Origin-Embedder-Policy absent | Toutes les pages | Faible | A02 | Risque accepte |
