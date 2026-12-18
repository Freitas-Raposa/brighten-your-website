# Tarefa 32 — Domínio, e-mail, técnica e segurança

## 1. Proposta de domínio e e-mail (só proposta — nada foi comprado)

Endereço atual: `radardapesca.aquadastro.online` (longo e difícil de falar no rádio/WhatsApp).

| Opção | Por quê | Observação |
|---|---|---|
| **radardapesca.com.br** (recomendado) | Curto, brasileiro, passa confiança | Ver se está livre e o preço em https://registro.br — exige CPF ou CNPJ |
| radardapesca.org.br | Combina com entidade sem fins lucrativos (UEPA/IDPAMA) | No registro.br, ".org.br" pede CNPJ de entidade |
| radardapesca.app.br | Combina com o site instalável | Ver disponibilidade no registro.br |

Disponibilidade e preço: **a confirmar** no registro.br (o Claude não consegue consultar daqui).
Ao comprar, o endereço atual continua funcionando e passa a redirecionar para o novo, sem perder o Google.

E-mail profissional (ex.: `contato@radardapesca.com.br`), opções a comparar antes de decidir:
- E-mail da própria Hostinger (ver se o plano do VPS/domínio já inclui caixas de e-mail).
- Zoho Mail — tinha plano gratuito para poucas caixas; **conferir as condições atuais** no site deles.
- Google Workspace — pago por usuário.

Decisão do Edberto: [ ] aprovo a opção ________ [ ] quero ver mais opções

## 2. O que já está no código
- HTTPS: o site já abre só com https (servidor da Hostinger). O script de checagem avisa
  quando o certificado estiver perto de vencer.
- Página de erro amigável (404) com busca e atalhos; página de falha em português.
- Site instalável e com o essencial guardado para abrir sem internet.

## 3. Rotinas no VPS (scripts em `scripts/vps/`)
| Rotina | Quando | O que faz |
|---|---|---|
| `backup.sh` | todo dia, 3h | Guarda as propagandas, os pedidos de aviso/orçamento e o `.env` em `/root/backups-radar`, mantém 14 dias |
| `checar-site.sh` | a cada 5 min | Testa o site; se cair 2 vezes seguidas, religa o contêiner e avisa |
| `checar-links.sh` | segunda, 6h | Testa todas as páginas do sitemap e os links oficiais das páginas principais; anota os quebrados |
| atualizações | automático | Atualizações de segurança do Ubuntu (unattended-upgrades) |

Os registros ficam em `/var/log/radar-*.log`.

Aviso no celular quando o site cair (grátis, sem cadastro): instalar o app **ntfy** no celular,
assinar um tópico secreto (ex.: `radar-pesca-` + números aleatórios) e colocar esse nome em
`NTFY_TOPICO` no arquivo `/root/radar-rotinas.conf`. Sem isso, o aviso fica só no registro.

Backup fora do VPS: recomendado também ligar os **snapshots/backups do VPS no painel da Hostinger**
(ver se o plano inclui) — assim, se o servidor inteiro falhar, os dados não se perdem.
