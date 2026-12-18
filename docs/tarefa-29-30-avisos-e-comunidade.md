# Tarefa 29 — Avisos só com autorização

## Como funciona
- A pessoa pede em **/alertas**: escolhe cidade, tipo de aviso (prazo e/ou entrevista), canal
  (WhatsApp ou e-mail) e marca a autorização. Sem marcar, o botão não funciona e o servidor recusa.
- O site guarda: cidade, contato, data e o texto exato da autorização
  (pasta `/root/radardapesca-midia/privado/alertas.json` no VPS — entra no backup).
- Cada pessoa recebe um link próprio de cancelamento: **/alertas/cancelar?t=...** → 1 toque.
  Ao cancelar, o contato é apagado.

## Como mandar um aviso (sem custo)
1. Abrir **/admin-pedidos** e entrar com a mesma senha do /admin.
2. Filtrar pela cidade. Cada pessoa tem o botão "Avisar no WhatsApp" ou "Avisar por e-mail",
   que abre a mensagem pronta **já com o link de cancelamento**.
3. Trocar `[escreva aqui o aviso com a fonte oficial]` pelo aviso, com o link do órgão.
4. Só mandar aviso com fonte oficial (MTE, MPA, Fundacentro, Diário Oficial).

Não incluído (precisaria de serviço pago ou servidor de e-mail): envio automático em massa por
WhatsApp e notificação no celular com o site fechado. Se quiser no futuro, o Claude propõe as
opções e os custos antes.

# Tarefa 30 — Comunidade

## Calendário semanal fixo

| Dia | Série | O que publicar | Onde |
|---|---|---|---|
| Segunda | **Prazo da semana** | Prazo que vence ou abre na semana, com a fonte oficial e a contagem de dias | Site (notícia/explicação) + status do WhatsApp |
| Quarta | **Pergunta da semana** (enquete) | 1 pergunta simples com 2 a 4 respostas. Ex.: "Já fez o pedido do Seguro-Defeso do camarão?" | Enquete do WhatsApp/grupo e Facebook |
| Sexta | **Vídeo curto** | Até 60 s, **sempre com legenda**, explicando 1 assunto (ex.: "o que é o REAP") | Status, Facebook, Instagram — link para o site |
| Sábado (quinzenal) | **História de pescador** | Só com o termo de autorização assinado | Site + redes |

Regras: nada de dado pessoal de pescador sem autorização; nada de prazo sem fonte oficial; legenda
em todo vídeo (muita gente assiste sem som).

## Modelo de autorização de história (imprimir e assinar)

> **TERMO DE AUTORIZAÇÃO DE USO DE HISTÓRIA, IMAGEM E VOZ**
>
> Eu, ______________________________________, CPF ______________, morador(a) de
> ______________________ (____), autorizo o **Radar da Pesca** a publicar, sem pagamento:
>
> [ ] minha história, contada por mim em ____/____/______
> [ ] minha foto        [ ] meu vídeo        [ ] minha voz
> [ ] meu nome completo [ ] só meu primeiro nome [ ] sem nome
> [ ] minha cidade
>
> Onde pode publicar: [ ] site Radar da Pesca [ ] WhatsApp [ ] Facebook [ ] Instagram
>
> Sei que **não** serão publicados meu CPF, endereço, telefone, número do RGP, senha ou valores
> de benefício. Posso pedir para retirar a publicação a qualquer momento, pelo WhatsApp
> (98) 99609-4477, e ela será retirada do site em até 7 dias.
>
> ______________________, ____/____/______
>
> Assinatura: _______________________________
>
> Se não souber assinar: digital ou assinatura a rogo + testemunha: ______________________

Guardar o termo assinado (foto ou scanner) numa pasta própria, com o nome da pessoa e a data.
