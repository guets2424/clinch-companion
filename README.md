# Clinch Companion — v0.9.0

Application PWA personnelle de sports de combat : agenda, guide TV mondial, suivi direct, résultats et statistiques, roster, favoris, replay officiel et playlists personnelles autorisées. Interface française responsive.

## Lancement local (Windows 10 / Linux / macOS)

Installer Node.js 22 LTS ou ultérieur. Télécharger ce dépôt et ouvrir un terminal dans son dossier. Exécuter `npm start` (sans dépendance npm externe), puis ouvrir http://127.0.0.1:4173 dans le navigateur. Ctrl+C arrête le serveur.

Le serveur écoute uniquement sur l'ordinateur, pas le réseau local. Les préférences sont locales. Profil > Exporter/Importer sert au transfert manuel. Cache API local en mémoire. Authentification et notifications distantes ne sont pas incluses en mode local. Pour iPhone utiliser le site hébergé privé dans Safari et l'ajouter à l'écran d'accueil après validation HTTPS.

## Architecture

- web/ : PWA, données publiques sourcées, détails, filtres, guide TV, anti-spoiler.
- worker/ : API Worker, cache, profil, notifications et outils de veille.
- scripts/build.mjs : compile le module Worker ES.
- scripts/local-server.mjs : adaptateur HTTP indépendant à usage local.
- drizzle/ : migrations D1.
- npm test : compilation et tests de régression.

Le manifeste privé, paramètres personnels, identifiants, clés et caches ne sont pas dans ce dépôt public. L'application n'inclut ni abonnement IPTV ni flux non autorisé. Les droits régionaux sont à vérifier. Les sources gratuites ne couvrent pas tous les événements.

Le serveur peut utiliser une clé YouTube Data API optionnelle, configurée exclusivement dans l'environnement serveur comme YOUTUBE_DATA_API_KEY ; jamais dans le code ou le navigateur. Sans clé, les flux RSS et la veille existante restent utilisés. Ne pas désactiver la validation TLS.

Voir SUIVI.md pour les avancées et limites.

### Replay v0.9.0 (préparation)
Dans Replay, la recherche globale combine les références existantes et les publications détectées ; filtres plateforme, période, discipline, organisation et accès. Les catalogues officiels restent distincts des vidéos référencées. Le lecteur YouTube intégré en mode de confidentialité avancé exige un clic explicite et respecte les restrictions de YouTube ; aucune miniature ni titre révélateur avant action volontaire. Les flux sont revérifiés en application ouverte toutes les heures (15 minutes après un échec). La veille fermée nécessite une tâche distante et un accès fournisseur configuré ; elle n'est pas activée par cette version. Voir SUIVI.md pour l'audit et les limites.
