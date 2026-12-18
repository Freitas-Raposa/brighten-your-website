#!/bin/bash
# Radar da Pesca — instala as rotinas automáticas no VPS (rodar 1 vez, como root).
set -e
DIR=/root/radardapesca-site/scripts/vps
chmod +x "$DIR"/*.sh

if [ ! -f /root/radar-rotinas.conf ]; then
  cat > /root/radar-rotinas.conf <<'CONF'
# Configuração das rotinas do Radar da Pesca
SITE_URL=https://radardapesca.aquadastro.online
CONTEINER=radardapesca-site
BACKUP_DIR=/root/backups-radar
BACKUP_DIAS=14
# Para receber aviso no celular pelo app ntfy, coloque o nome do tópico secreto entre as aspas:
NTFY_TOPICO=""
CONF
  chmod 600 /root/radar-rotinas.conf
fi

# tira linhas antigas do Radar e põe as novas
( crontab -l 2>/dev/null | grep -v 'radardapesca-site/scripts/vps' ; cat <<CRON
0 3 * * * $DIR/backup.sh >> /var/log/radar-backup.log 2>&1
*/5 * * * * $DIR/checar-site.sh >> /var/log/radar-site.log 2>&1
0 6 * * 1 $DIR/checar-links.sh >> /var/log/radar-links.log 2>&1
CRON
) | crontab -

# atualizações de segurança automáticas do Ubuntu
if command -v apt-get >/dev/null; then
  DEBIAN_FRONTEND=noninteractive apt-get install -y unattended-upgrades >/dev/null
  dpkg-reconfigure -f noninteractive unattended-upgrades >/dev/null 2>&1 || true
fi

# primeiro backup e primeira checagem agora
"$DIR/backup.sh" | tee -a /var/log/radar-backup.log
"$DIR/checar-site.sh" | tee -a /var/log/radar-site.log
echo "Rotinas instaladas:"
crontab -l | grep radardapesca-site
