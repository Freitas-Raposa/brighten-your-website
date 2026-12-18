# Tarefa 22 — Medir visitas e retorno

## O que já está pronto no site
- Google Search Console: site verificado e sitemap enviado (ver `roadmap.md`). As 5 páginas novas
  (calendário, mapa, busca, avisos, anuncie) já estão no `public/sitemap.xml`.
- Google Analytics 4: o código já está no site, **desligado** até ter o código da propriedade.
  Os links compartilhados no WhatsApp levam a marca `utm_source=whatsapp`, e o app instalado leva
  `utm_source=app`, para o Analytics separar de onde veio cada visita.

## O que falta (só o Edberto pode fazer, com a conta Google dele)
1. Entrar em https://analytics.google.com com a mesma conta do Search Console.
2. Criar a propriedade "Radar da Pesca" → fluxo de dados **Web** → endereço
   `https://radardapesca.aquadastro.online`.
3. Copiar o "ID da métrica" (começa com `G-`).
4. Passar o código para o Claude, ou colar em `src/lib/site.ts` na linha
   `export const GA_MEASUREMENT_ID = "";` → `"G-XXXXXXXXXX"`, e publicar.
5. No Analytics: Administrador → Vinculações de produtos → **Search Console** → vincular.
   Assim as buscas do Google que trazem gente aparecem dentro do Analytics.

Custo: zero. Pronto quando os dois estiverem coletando (o Analytics mostra "Dados recebidos").

## Modelo de resumo mensal (1 página)

> Copie, preencha no dia 1º de cada mês com os números do mês anterior. Sem número = "a confirmar".

**Radar da Pesca — resumo de ______/20__**

| Item | Número | Mês anterior | Onde ver |
|---|---|---|---|
| Visitas (sessões) | | | Analytics → Relatórios → Aquisição |
| Pessoas diferentes (usuários) | | | Analytics → Relatórios → Visão geral |
| Pessoas que voltaram | | | Analytics → Retenção → "Usuários recorrentes" |
| Acessos pelo celular (%) | | | Analytics → Tecnologia → Categoria do dispositivo |
| Vindos do WhatsApp | | | Analytics → Aquisição → origem `whatsapp` |
| Vindos do Google | | | Search Console → Desempenho → Cliques |
| Pedidos de aviso novos | | | /admin-pedidos |
| Pedidos de orçamento | | | /admin-pedidos |

**5 páginas mais acessadas:** 1. ____ 2. ____ 3. ____ 4. ____ 5. ____
(Analytics → Engajamento → Páginas e telas)

**5 buscas do Google que mais trouxeram gente:** 1. ____ 2. ____ 3. ____ 4. ____ 5. ____
(Search Console → Desempenho → Consultas)

**O que funcionou:** ______________________
**O que fazer no próximo mês:** ______________________

Os números deste resumo são os únicos que podem ir para a página "Anuncie aqui" (Tarefa 31),
em `src/routes/anuncie.tsx`, lista `AUDIENCIA` e `AUDIENCIA_MEDIDA_EM`.
