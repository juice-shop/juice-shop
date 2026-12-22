# WAF et monitoring

Cette partie protège Juice Shop avec un pare-feu applicatif (WAF) et le surveille avec des métriques et des logs.

## Architecture

    Avec WAF :  utilisateur -> Caddy + Coraza (8080) -> Juice Shop
    Sans WAF :  utilisateur -> Juice Shop (3001, démonstration seulement)
    Métriques : node-exporter + Juice Shop -> Prometheus -> Grafana
    Logs :      conteneurs + système -> Alloy -> Loki -> Grafana

## Services et ports

Tous les ports sont publiés sur 127.0.0.1 (accès depuis la VM, ou par tunnel SSH).

| Service | Port | Rôle |
|---|---|---|
| waf | 8080 | Caddy + Coraza + règles OWASP CRS |
| juice-shop | 3001 | Application, directe, sans WAF (démonstration) |
| grafana | 3000 | Dashboards et logs |
| prometheus | 9090 | Collecte des métriques |
| node-exporter | aucun | Métriques de la machine, lues par Prometheus |
| loki | aucun | Stockage des logs |
| alloy | aucun | Collecte des logs des conteneurs et du système |

## Lancement

Prérequis : Ubuntu avec Podman et podman-compose, accès au dépôt, et 40 Go de disque environ.

1. Se connecter au registre de l'image de l'équipe (token avec read:packages) :

        podman login ghcr.io -u VOTRE_UTILISATEUR

2. Activer le socket Podman utilisateur (utilisé par Alloy) :

        systemctl --user enable --now podman.socket

3. Construire l'image du WAF (Caddy compilé avec Coraza) :

        podman build --network=host -t localhost/caddy-coraza ./waf

4. Créer le fichier .env (non versionné) :

        echo "GRAFANA_ADMIN_PASSWORD=choisir_un_mot_de_passe" > .env
        chmod 600 .env

5. Lancer les services :

        podman-compose up -d
        podman ps

Le déploiement automatique (Ansible, rootless) est décrit dans deploy/ansible.

## Vérifications

    podman ps --format "{{.Names}}" | wc -l
    curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080
    curl -s http://localhost:9090/api/v1/targets | grep -o '"health":"[a-z]*"'

Résultats attendus : 7 conteneurs, code 200, deux cibles "up".

Grafana (http://localhost:3000, utilisateur admin) reçoit ses sources de données (Prometheus, Loki) et le dashboard Node Exporter Full par provisioning, sans configuration manuelle.

## Démonstration : avec et sans WAF

    BODY='{"email":"'"'"' OR 1=1--","password":"x"}'
    curl -s -o /dev/null -w "%{http_code}\n" -X POST -H "Content-Type: application/json" -d "$BODY" http://localhost:3001/rest/user/login
    curl -s -o /dev/null -w "%{http_code}\n" -X POST -H "Content-Type: application/json" -d "$BODY" http://localhost:8080/rest/user/login

- Port 3001 (sans WAF) : 200, l'injection SQL réussit.
- Port 8080 (avec WAF) : 403, la requête est bloquée.

Le blocage est visible dans Grafana (Explore, source loki) :

    {container="waf"} |= "Access denied"

## Configuration du WAF

Le fichier waf/Caddyfile charge les règles OWASP CRS. SecRuleEngine On bloque, Off désactive le blocage. La règle 920420 est désactivée uniquement pour /socket.io/, qui était bloqué à tort (faux positif).

## Limites

- Le WAF réduit le risque mais ne corrige pas les failles de l'application.
- Le port 3001 expose l'application sans protection : réservé à la démonstration.
- Les métriques réseau de node-exporter montrent les interfaces du conteneur (eth0, lo), pas celles de la VM.
- Prometheus et Loki n'ont pas de volume dédié : l'historique est perdu si les conteneurs sont recréés.
- Pas d'alertes automatiques.
