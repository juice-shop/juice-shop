# Infrastructure (Ansible + Podman)

## Préparer la VM
- Ubuntu 26.04, disque 40 Go, réseau NAT
- Installer openssh-server
- Ajouter la clé SSH (ssh-copy-id) et activer sudo sans mot de passe
- Sur la machine de contrôle : Ansible et la collection containers.podman

## Déployer
Copier ansible/inventory.ini.example vers ansible/inventory.ini et mettre l'IP et l'utilisateur.
Depuis la racine du dépôt :

    read -rs GRAFANA_ADMIN_PASSWORD && export GRAFANA_ADMIN_PASSWORD
    ansible-playbook -i deploy/ansible/inventory.ini deploy/ansible/playbook.yml

Le mot de passe Grafana n'est appliqué qu'à la création du volume.

## Accès (tunnel SSH)

    ssh -L 8080:127.0.0.1:8080 -L 3001:127.0.0.1:3001 -L 3000:127.0.0.1:3000 -L 9090:127.0.0.1:9090 USER@IP

8080 : avec WAF, 3001 : sans WAF, 3000 : Grafana, 9090 : Prometheus

## Déploiement automatique
Runner GitHub (label deploy-vm) installé comme service sur la VM, inventaire dans ~/deploy/inventory.ini.

## Dépannage
Si le port 8080 ne répond pas après un déploiement :

    systemctl --user restart juice-stack.service
