# Suivi budgétaire 2026 — DP El Hajeb

Base de projet Laravel API + Next.js, préparée à partir du fichier HTML fourni.

## Données reprises
- 505 lignes budgétaires ;
- 542 écritures du registre RAM/EXE ;
- les listes de budgets, articles et paragraphes sont conservées dans `data/source-budget-2026.json`.

## Rôles prévus
- `admin` : gestion des utilisateurs et des données ;
- `consultation` : lecture seule.

## Important
Ce livrable est un **socle de développement**, pas une application prête à exposer sur Internet. Avant production : terminer les endpoints de paiement/crédit et gestion des comptes, mettre en place login/logout avec Sanctum, tests d'autorisations, validation et journal d'audit, configuration CORS/cookies, HTTPS, sauvegardes et gestion des secrets. Ne pas importer de données réelles sur un serveur public avant validation des accès.
