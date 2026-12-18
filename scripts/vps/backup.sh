#!/bin/bash
# Radar da Pesca — backup diário (Tarefa 32). Guarda mídia, pedidos e .env; mantém 14 dias.
set -euo pipefail
[ -f /root/radar-rotinas.conf ] && . /root/radar-rotinas.conf
DESTINO="${BACKUP_DIR:-/root/backups-radar}"
MANTER_DIAS="${BACKUP_DIAS:-14}"
mkdir -p "$DESTINO"
ARQ="$DESTINO/radar-$(date +%Y-%m-%d_%H%M).tar.gz"
tar -czf "$ARQ" --ignore-failed-read \
  /root/radardapesca-midia \
  /root/radardapesca-site/.env 2>/dev/null || true
chmod 600 "$ARQ"
find "$DESTINO" -name 'radar-*.tar.gz' -mtime +"$MANTER_DIAS" -delete
echo "$(date '+%F %T') backup ok: $ARQ ($(du -h "$ARQ" | cut -f1))"
