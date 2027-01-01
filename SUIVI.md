# Clinch Companion — suivi de développement

## 1er janvier 2027 — v0.8.0
Base récupérée depuis le dépôt source du site privé (v0.7.0). Le dépôt GitHub dédié ne contenait que le README initial. Aucun changement de visibilité du site ni migration de profils.

| Étape | Réalisation | À vérifier / suite |
|---|---|---|
| 1 — SSL | HTTPS de l'hébergement répond sans désactiver TLS (401 attendu hors session). Diagnostic d'API et reprise au retour réseau. | Alerte native iPhone : tester Safari directement, données mobiles, date/heure. Ne jamais accepter un certificat inconnu. |
| 2 — GitHub | Export limité aux sources, tests, docs, icônes et migrations. Exclusion manifeste privé, dist, secrets et données personnelles. | Vérifier le commit et les fichiers à distance. |
| 3 — indépendance | Serveur Node local, sans dépendance npm, uniquement loopback. | Hébergement HTTPS indépendant et synchronisation multiappareils restent à configurer ; pas de publication externe automatique. |
| 4 — API | Endpoint de santé, cache, séparation des modes, diagnostics. | Étendre les fournisseurs autorisés, récupération complète et droits TV. |
| 5 — direct | 27 fiches statistiques existantes conservées ; clôture MVP et mise à jour des cartes UFC de janvier, ancien direct expiré retiré du centre. | Statistiques détaillées supplémentaires selon données vérifiables. |
| 6 — IPTV | Import M3U et Xtream conservés ; lecture externe VLC si HTTP. | Tester un abonnement autorisé réel sur iPhone/Windows ; aucun identifiant dans les tests. |
| 7 — replay | RSS existant + fallback officiel YouTube Data API facultatif, erreurs par source. | Clé serveur absente et flux externes non garantis, tâche arrière-plan non réactivée. |
| 8 — tests | Régression Node : identité, préférences, cache, données, statistiques, M3U, replay, santé. Local HTTP : index, profil et refus d’origine tierce. | Test sur appareils physiques et lancement depuis Safari. |

Données sportives mises à jour à partir des pages de MMA Fighting (MVP du 24/12), UFC Fight Night (23 janvier) et UFC 336. Pas de résultats non sourcés ajoutés.

## Vérifications après déploiement — 1er janvier 2027
- Code source : commit `9f15fbf6d02788563c7cc0b4336ba162c31a766e` ; 34 fichiers, empreintes vérifiées, aucune entrée .openai, dist ou .env.
- Publication privée réussie, même projet et même URL. Santé API : HTTP 200, v0.8.0, HTTPS=true, cache=ok.
- Direct : HTTP 200, UFC et PFL connectés, ESPN boxe HTTP 400. Pas de garantie de couverture en direct de toutes les organisations.
- Replay : HTTP 200, 3 notices de veille conservées ; les 12 flux RSS ne répondent pas (dont Hexagone HTTP 429). Le fallback YouTube officiel a réussi les tests simulés mais n'est pas activé faute de clé serveur. Push distant non activé.
- Tests unitaires + HTTP local réussis. L'alerte TLS du téléphone reste à vérifier sur l'appareil physique, ainsi que l'IPTV réelle. Aucune désactivation TLS.
