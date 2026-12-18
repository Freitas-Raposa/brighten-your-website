#!/bin/bash
# Radar da Pesca — checa o site a cada 5 min (Tarefa 32). Se cair 2 vezes seguidas, religa e avisa.
[ -f /root/radar-rotinas.conf ] && . /root/radar-rotinas.conf
SITE="${SITE_URL:-https://radardapesca.aquadastro.online}"
CONTEINER="${CONTEINER:-radardapesca-site}"
ESTADO=/tmp/radar-falhas

avisar() {
  echo "$(date '+%F %T') $1"
  if [ -n "${NTFY_TOPICO:-}" ]; then
    curl -s -m 15 -H "Title: Radar da Pesca" -d "$1" "https://ntfy.sh/$NTFY_TOPICO" >/dev/null || true
  fi
}

if curl -fsS -m 20 -o /dev/null "$SITE/" && curl -fsS -m 20 -o /dev/null "$SITE/seguro-defeso"; then
  if [ -f "$ESTADO" ]; then
    avisar "Site voltou ao normal."
    rm -f "$ESTADO"
  fi
else
  FALHAS=$(( $(cat "$ESTADO" 2>/dev/null || echo 0) + 1 ))
  echo "$FALHAS" > "$ESTADO"
  echo "$(date '+%F %T') falha $FALHAS ao abrir $SITE"
  if [ "$FALHAS" -eq 2 ]; then
    docker restart "$CONTEINER" >/dev/null 2>&1
    avisar "Site fora do ar. O contêiner $CONTEINER foi religado. Confira: $SITE"
  fi
fi

# certificado HTTPS: avisa 1 vez por dia se faltar menos de 15 dias
if [ "$(date +%H%M)" -ge 0800 ] && [ "$(date +%H%M)" -lt 0805 ]; then
  HOST=$(echo "$SITE" | sed -E 's#https?://([^/]+).*#\1#')
  FIM=$(echo | openssl s_client -servername "$HOST" -connect "$HOST:443" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
  if [ -n "$FIM" ]; then
    DIAS=$(( ( $(date -d "$FIM" +%s) - $(date +%s) ) / 86400 ))
    [ "$DIAS" -lt 15 ] && avisar "Certificado HTTPS vence em $DIAS dias."
  fi
fi
exit 0
