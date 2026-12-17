# WAF et Monitoring (Soufiane)

## Services
- waf : Caddy + Coraza + OWASP CRS (port 8080)
- juice-shop : application, accessible seulement via le WAF
- prometheus (9090) et node_exporter (9100) : métriques
- loki et alloy : logs
- grafana (3000) : dashboards

## Lancement
1. sudo apt install podman podman-compose prometheus-node-exporter
2. systemctl --user enable --now podman.socket
3. podman build --network=host -t localhost/caddy-coraza ./waf
4. podman-compose up -d

## Configuration Grafana (manuelle)
- Data sources : http://prometheus:9090 et http://loki:3100
- Dashboard : Node Exporter Full (ID 1860)

## Tests réalisés
- Page d'accueil : 200
- SQL Injection : 403
- XSS : 403
- Logs visibles dans Grafana

## Problème rencontré
Faux positif : la règle 920420 bloquait /socket.io/.
Elle est désactivée uniquement pour ce chemin.
