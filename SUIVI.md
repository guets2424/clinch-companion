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

## 1er janvier 2027 — v0.9.0 (branche de préparation, non déployée)
Base : v0.8.0, commit `04cb606fa64fc9d9343d5a1db088a9becbef3ea5`. Sites : version publiée 9 inchangée.

| Étape | Réalisation | Vérification / limite |
|---|---|---|
| 1 — audit FMHY | Sections Live Sports et Sports Replays consultées. Retenir la catégorie chaînes YouTube officielles et les catalogues des détenteurs de droits ; exclure les agrégateurs non vérifiés, miroirs et torrents. | FMHY n'est pas une API de disponibilité ni une preuve de droits. |
| 2 — sources | 13 chaînes fixes (ajout Dirty Boxing Championship), 3 entrées de catalogue (Dirty Boxing et 2 BRAVE CF), sources existantes conservées. | Aucun accès gratuit territorial garanti. |
| 3 — moteur | Fusion des références de galas et des notices RSS/API/veille ; dédoublonnage par URL vidéo, tri par publication ou date de gala, recherche par termes, filtres plateforme/période/sport/organisation/format/accès/favoris. Catalogues distincts des résultats vidéo. | Recherche dans les données connues, pas d'indexation intégrale des plateformes externes. |
| 4 — lecteur | Intégration YouTube officielle, domaine youtube-nocookie.com ; chargement volontaire, URL construite sur ID strict, pas de proxy vidéo, pas d'intégration des sources personnelles ou des notices web non vérifiées. | YouTube peut empêcher l'intégration, afficher des titres ou imposer des restrictions régionales ; lien officiel de secours. |
| 5 — anti-spoiler | Aucun titre de vidéo ni miniature dans les résultats par défaut ; dévoilement volontaire, avertissement avant lecteur externe. | Les plateformes tierces ne sont pas sous notre contrôle. |
| 6 — actualisation | Vérification automatique en application ouverte, cadence horaire et tentative après 15 minutes si échec ; reprise au retour réseau/visibilité ; cache conservé. | Veille distante antérieure toujours suspendue ; clé YouTube Data API absente ; aucune collecte réelle garantie sans accès aux flux. |
| 7 — tests | Suite Node v0.8 conservée + tests dédoublonnage, filtres, masquage, révélation, intégration strictement limitée et refus des URL tierces. | Tests simulés, pas de contrôle du lecteur sur iPhone physique. |
| 8 — livraison | Branche GitHub dédiée v0.9.0 ; aucune fusion ni publication. Source compatible avec le build Worker existant. | Déploiement après revue et vérification sur appareil. |

Sources d'audit :
- https://fmhy.net/video#live-sports et https://fmhy.net/video#sports-replays
- https://www.bravecf.com/ways-to-watch et https://www.bravecf.com/news/brave-cf-92-start-time-where-to-watch-and-more
- https://www.youtube.com/channel/UCJh0fnKUhijBDWgaikA79iw
- https://www.onefc.com/playlists/event-replay/ et https://www.onefc.com/watch-faq/
- https://www.ufc.com/fightpass
- https://support.google.com/youtube/answer/171780?hl=fr et https://developers.google.com/youtube/player_parameters

Sécurité : aucune clé API, configuration privée Sites, identifiants IPTV, donnée personnelle ou fichier de build dans le dépôt. TLS inchangé. Aucun service payant supplémentaire.

### Contrôles finaux
- GitHub : branche `v0.9.0-replay`, premier commit `2261211776a520140b76aea066775dc432770097`, comparaison avec main : 12 fichiers modifiés, aucune suppression de fichier ni fichier privé ajouté.
- Sites : source privée v0.8.0 récupérée avec validation TLS ; branche de travail locale v0.9.0, 12 fichiers synchronisés, build Worker et tests Node réussis avec le manifeste du projet préservé. Aucun push vers Sites, aucune nouvelle version sauvegardée ou déployée ; version publique/privée en service toujours 9 (v0.8.0).
- HTTP localhost : santé v0.9.0 / cache ok, accueil et module replay HTTP 200, origine tierce HTTP 403. Pas de test de lecture vidéo externe ni sur iPhone physique.
