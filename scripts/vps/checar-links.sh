#!/bin/bash
# Radar da Pesca — procura links quebrados toda semana (Tarefa 32).
[ -f /root/radar-rotinas.conf ] && . /root/radar-rotinas.conf
SITE="${SITE_URL:-https://radardapesca.aquadastro.online}"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

curl -fsS -m 30 "$SITE/sitemap.xml" | grep -o '<loc>[^<]*</loc>' | sed 's#</\?loc>##g' > "$TMP/paginas"
for p in / /seguro-defeso /entrevista-seguro-defeso /calendario-defesos /guia/seguro-defeso-maranhao /guia/rgp-suspenso-reativacao /anuncie; do
  curl -fsS -m 30 "$SITE$p" | grep -o 'href="https\?://[^"]*"' | sed 's/^href="//; s/"$//' | sed 's/&amp;/\&/g'
done | grep -v "$SITE" | grep -v 'wa.me\|fonts.g' | sort -u > "$TMP/externos"

QUEBRADOS=0
while read -r url; do
  [ -z "$url" ] && continue
  cod=$(curl -s -o /dev/null -L -m 30 -A "Mozilla/5.0 (RadarDaPesca link-check)" -w '%{http_code}' "$url")
  case "$cod" in
    2*|3*) ;;
    *) echo "QUEBRADO ($cod): $url"; QUEBRADOS=$((QUEBRADOS+1)) ;;
  esac
  sleep 1
done < <(cat "$TMP/paginas" "$TMP/externos")

TOTAL=$(cat "$TMP/paginas" "$TMP/externos" | wc -l)
echo "$(date '+%F %T') checagem: $TOTAL links, $QUEBRADOS quebrados"
if [ "$QUEBRADOS" -gt 0 ] && [ -n "${NTFY_TOPICO:-}" ]; then
  curl -s -m 15 -H "Title: Radar da Pesca" -d "$QUEBRADOS link(s) quebrado(s). Veja /var/log/radar-links.log" "https://ntfy.sh/$NTFY_TOPICO" >/dev/null || true
fi
