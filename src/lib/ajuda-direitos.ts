/**
 * Resumos do painel "Precisa de ajuda com seus direitos de pescador?".
 * Texto próprio do Radar da Pesca, em linguagem simples. Trechos entre **asteriscos** saem em negrito.
 * Revisado em 20/12/2026. Ao mudar regra ou prazo, atualizar aqui.
 */
export type Secao = { titulo: string; texto?: string; itens?: string[] };
export type Alerta = { tipo: "atencao" | "perigo"; texto: string };
export type LinkOficial = { nome: string; url: string };

export type AjudaDireito = {
  id: string;
  nome: string;
  assunto: string;
  secoes: Secao[];
  alertas: Alerta[];
  links: LinkOficial[];
};

const MEU_INSS = { nome: "Meu INSS", url: "https://meu.inss.gov.br" };
const EMPREGA_BRASIL = { nome: "Site Emprega Brasil", url: "https://empregabrasil.mte.gov.br" };

export const AJUDA_DIREITOS: AjudaDireito[] = [
  {
    id: "defeso",
    nome: "Seguro-Defeso",
    assunto: "o Seguro-Defeso",
    secoes: [
      {
        titulo: "Para que serve",
        texto:
          "Quando o IBAMA fecha a pesca de uma espécie para ela se reproduzir (o defeso), o pescador artesanal fica sem poder trabalhar. O Seguro-Defeso garante uma renda nesse tempo: **um salário mínimo por mês** enquanto durar o defeso, e só um seguro por ano.",
      },
      {
        titulo: "Quem tem direito",
        itens: [
          "Quem vive da pesca artesanal, sozinho ou com a família, sem patrão;",
          "Quem tem o **RGP ativo há pelo menos 1 ano**;",
          "Quem mora em cidade onde vale o defeso daquela espécie;",
          "Quem pescou sem parar antes do defeso e pagou a contribuição (DAE ou nota de venda) nos meses de pesca;",
          "Quem entregou o REAP, tem biometria, CadÚnico atualizado e conta gov.br.",
        ],
      },
      {
        titulo: "Como receber",
        itens: [
          "O pedido é feito no **app Carteira de Trabalho Digital** ou no site **Emprega Brasil**, entrando com a conta gov.br;",
          "Pode pedir de **30 dias antes até 90 dias depois do começo do defeso**. Se o defeso durar 90 dias ou menos, dá até o último dia dele;",
          "Sem pendência, a 1ª parcela costuma sair em até 30 dias;",
          "Os avisos do governo chegam só pelo app e pelo Emprega Brasil. Olhe toda semana.",
        ],
      },
    ],
    alertas: [
      {
        tipo: "perigo",
        texto:
          "**Não tem direito:** quem tem emprego, outra renda fora da pesca, aposentadoria ou BPC, quem só faz apoio à pesca ou quem já recebeu outro seguro-defeso no mesmo ano. Pensão por morte, auxílio-acidente e Bolsa Família **não** atrapalham.",
      },
      {
        tipo: "atencao",
        texto:
          "**Fique atento:** o REAP dos anos de 2021 a 2025 pode ser entregue até **31/12/2026**. Confira também se o endereço é o mesmo no RGP, no CadÚnico e no comprovante — muita negativa vem só disso. Nunca passe sua senha do gov.br para ninguém.",
      },
    ],
    links: [
      { nome: "Pedir o Seguro-Defeso (gov.br)", url: "https://www.gov.br/pt-br/servicos/solicitar-seguro-defeso-pescador-artesanal" },
      EMPREGA_BRASIL,
      { nome: "Lei do Seguro-Defeso (Lei 10.779)", url: "https://www.planalto.gov.br/ccivil_03/leis/2003/l10.779.htm" },
    ],
  },
  {
    id: "recurso",
    nome: "Recurso do Seguro-Defeso",
    assunto: "um recurso do Seguro-Defeso",
    secoes: [
      {
        titulo: "Para que serve",
        texto:
          "Serve para quando o pedido foi **negado**, ficou com **pendência** ou a parcela **parou** depois de liberada. Primeiro veja no app ou no Emprega Brasil qual foi o motivo exato.",
      },
      {
        titulo: "Qual é o seu caso?",
        itens: [
          "**Pediram documento ou correção:** responda pelo mesmo canal, mandando o documento certo;",
          "**Foi negado e você não concorda:** cabe recurso ao Ministério do Trabalho. É uma chance só, então capriche nas provas;",
          "Em ambos, o prazo é de **120 dias** contados do aviso.",
        ],
      },
      {
        titulo: "A parcela parou depois de liberada?",
        itens: [
          "**\"Suspensa por evento\":** o sistema achou algo novo no seu nome — um CNPJ, um emprego, uma contribuição ou um benefício do INSS. Se a informação estiver errada ou não tirar o direito (ex.: MEI parada, pensão por morte), pede-se a **reemissão da parcela** com a prova, em até 2 anos. Se for emprego de verdade no defeso, a parcela não é paga.",
          "**\"Suspenso por auditoria\":** é um alerta do sistema na hora de pagar, sem dizer o motivo. Não é acusação. A defesa é mostrar que você é pescador de verdade: **RGP ativo e REAP mais recente**, em recurso dentro de 120 dias.",
        ],
      },
    ],
    alertas: [
      {
        tipo: "atencao",
        texto:
          "**Importante:** recurso não conserta cadastro. Se o erro está no RGP, no CadÚnico, no CNIS ou no endereço, é preciso corrigir lá primeiro. É aí que muita gente perde o seguro.",
      },
      {
        tipo: "perigo",
        texto:
          "**Erros que custam caro:** recorrer sem o REAP mais recente, pedir reemissão quando o emprego é real e, havendo dois avisos, provar só um.",
      },
    ],
    links: [
      { nome: "Emprega Brasil (recurso e acompanhamento)", url: "https://empregabrasil.mte.gov.br" },
      { nome: "Portal Facilita do MTE (acertos e reemissão) — ou ligue 158", url: "https://atendimento.trabalho.gov.br" },
    ],
  },
  {
    id: "aposentadoria",
    nome: "Aposentadoria",
    assunto: "aposentadoria de pescador",
    secoes: [
      {
        titulo: "Para que serve",
        texto:
          "É a renda mensal para o pescador artesanal que chegou na idade de parar. Como segurado especial, ele se aposenta mais cedo que o trabalhador da cidade.",
      },
      {
        titulo: "Quem tem direito",
        itens: [
          "**Homem com 60 anos** ou **mulher com 55 anos**;",
          "Que prove **15 anos de pesca artesanal** (180 meses), sozinho ou com a família;",
          "Que ainda esteja na pesca quando fizer o pedido.",
        ],
      },
      {
        titulo: "Como receber",
        itens: [
          "Pelo app ou site **Meu INSS**, com a conta gov.br, no serviço \"Aposentadoria por Idade Rural\";",
          "Separe: RGP, comprovantes de pesca (notas, DAEs, REAP), declaração da entidade e a autodeclaração de pescador;",
          "Acompanhe o pedido no Meu INSS. Atendimento por telefone: 135.",
        ],
      },
    ],
    alertas: [
      {
        tipo: "atencao",
        texto:
          "**Não fechou os 15 anos só de pesca?** Dá para juntar o tempo de pesca com tempo de carteira assinada ou de contribuição — é a aposentadoria **híbrida**, mas aí a idade é a da cidade (65 homem / 62 mulher).",
      },
    ],
    links: [
      { nome: "Pedir Aposentadoria por Idade Rural (gov.br)", url: "https://www.gov.br/pt-br/servicos/solicitar-aposentadoria-por-idade-para-trabalhador-rural" },
      MEU_INSS,
    ],
  },
  {
    id: "doenca",
    nome: "Auxílio-doença",
    assunto: "auxílio-doença",
    secoes: [
      {
        titulo: "Para que serve",
        texto:
          "Hoje se chama **auxílio por incapacidade temporária**. É pago quando o pescador, por doença ou acidente, fica **mais de 15 dias** sem conseguir trabalhar.",
      },
      {
        titulo: "Quem tem direito",
        itens: [
          "Pescador artesanal (segurado especial) que prove a pesca nos **12 meses antes** de ficar doente;",
          "Em caso de acidente, essa exigência dos 12 meses não se aplica;",
          "Para o segurado especial, o valor é de **um salário mínimo**.",
        ],
      },
      {
        titulo: "Como receber",
        itens: [
          "Pelo **Meu INSS**, opção \"Benefício por Incapacidade\";",
          "Tenha em mãos o atestado ou laudo médico recente, legível, com o CID, a data e quantos dias de afastamento;",
          "O INSS pode analisar só pelo documento ou marcar perícia;",
          "Leve também as provas de que vive da pesca (RGP, REAP, DAEs).",
        ],
      },
    ],
    alertas: [
      {
        tipo: "atencao",
        texto:
          "**Atenção:** quem recebe auxílio-doença no período do defeso deve conversar antes sobre como isso afeta o Seguro-Defeso.",
      },
    ],
    links: [
      { nome: "Pedir Auxílio por Incapacidade Temporária (gov.br)", url: "https://www.gov.br/pt-br/servicos/solicitar-beneficio-por-incapacidade-temporaria-auxilio-doenca" },
      MEU_INSS,
    ],
  },
  {
    id: "maternidade",
    nome: "Salário-maternidade",
    assunto: "salário-maternidade",
    secoes: [
      {
        titulo: "Para que serve",
        texto:
          "É a renda que a pescadora recebe para cuidar do bebê nos primeiros meses. Também vale para adoção e para aborto não criminoso.",
      },
      {
        titulo: "Quem tem direito",
        itens: [
          "Pescadora artesanal (segurada especial) que prove a pesca nos **10 meses antes** do parto;",
          "O valor é de **um salário mínimo** por mês, por **120 dias** (4 meses);",
          "Pode pedir em até **5 anos** depois do nascimento — mas quanto antes, melhor.",
        ],
      },
      {
        titulo: "Como receber",
        itens: [
          "Pelo **Meu INSS**, serviço \"Salário-Maternidade Rural\";",
          "Separe: certidão de nascimento da criança, RGP e provas da pesca nos meses antes do parto (DAEs, REAP, notas, declaração da entidade).",
        ],
      },
    ],
    alertas: [
      {
        tipo: "atencao",
        texto:
          "**Dica:** o pedido costuma ser negado por falta de prova da pesca no ano da gravidez. Guarde todo comprovante desse período.",
      },
    ],
    links: [
      { nome: "Pedir Salário-Maternidade Rural (gov.br)", url: "https://www.gov.br/pt-br/servicos/solicitar-salario-maternidade-rural" },
      MEU_INSS,
    ],
  },
  {
    id: "rgp",
    nome: "RGP / Carteira de pescador",
    assunto: "o RGP (carteira de pescador)",
    secoes: [
      {
        titulo: "Para que serve",
        texto:
          "O RGP (Registro Geral da Atividade Pesqueira) é a **identidade profissional** do pescador. Sem ele ativo, não há Seguro-Defeso e fica muito mais difícil provar a pesca no INSS.",
      },
      {
        titulo: "Quem pode tirar",
        itens: [
          "Quem tem **18 anos ou mais** e trabalha na pesca;",
          "O cadastro é **gratuito** e feito no sistema **PesqBrasil**, do Ministério da Pesca, com a conta gov.br.",
        ],
      },
      {
        titulo: "Como manter em dia",
        itens: [
          "Entregar o **REAP todo ano** (relatório do que pescou e vendeu);",
          "Mudou endereço ou algum dado? Avise no sistema em até **60 dias**;",
          "Use o mesmo nome, CPF e endereço em todos os cadastros.",
        ],
      },
    ],
    alertas: [
      {
        tipo: "perigo",
        texto:
          "**RGP suspenso ou cancelado?** Em 2026 muitas licenças foram suspensas. Confira o seu. Existem caminhos para reativar, mas resolva isso **antes** de pedir o Seguro-Defeso.",
      },
    ],
    links: [
      { nome: "Ministério da Pesca — Registro e PesqBrasil", url: "https://www.gov.br/mpa/pt-br/assuntos/cadastro-registro-e-monitoramento" },
      { nome: "Mudar dados no RGP (gov.br)", url: "https://www.gov.br/pt-br/servicos/solicitar-alteracao-cadastral-no-registro-geral-da-atividade-pesqueira-rgp" },
    ],
  },
];
