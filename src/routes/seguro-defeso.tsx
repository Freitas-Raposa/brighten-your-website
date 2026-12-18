import type { ReactNode } from "react";
import { SeloFonte } from "@/components/SeloFonte";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  MessageCircle,
  Share2,
  ShieldAlert,
} from "lucide-react";
import { AquaCadastroBanner, WhatsAppFloatingButton } from "@/components/AquaCadastroPromo";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Guia completo do Seguro-Defeso (Tarefa 1 do plano de melhorias de 17/12/2026).
 * Texto conferido em fontes oficiais (MTE, MPA, Lei nº 10.779/2003, CODEFAT).
 * Ao mudar lei, portaria ou resolução: revisar o texto e trocar ATUALIZADO_EM.
 */
const ATUALIZADO_EM = "17/12/2026";
const ATUALIZADO_ISO = "2026-12-17";

const PAGE_URL = `${SITE_URL}/seguro-defeso`;
const PAGE_TITLE = `Seguro-Defeso: quem tem direito, documentos, prazo para pedir e por que não recebi — ${SITE_NAME}`;
const PAGE_DESC =
  "Guia completo do Seguro-Defeso do pescador artesanal: quem tem direito, documentos, valor, prazo para pedir pelo MTE, passo a passo, recurso e motivos de não recebimento. Atualizado em " +
  ATUALIZADO_EM +
  ".";

const URL_MTE =
  "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/acoes-e-programas/programas-projetos-acoes-obras-e-atividades/seguro-desemprego-do-pescador-artesanal";
const URL_MPA_PRAZO =
  "https://www.gov.br/mpa/pt-br/assuntos/noticias/prazo-para-solicitar-o-seguro-defeso-e-ampliado-confira";
const URL_CODEFAT_1045 =
  "https://portalfat.trabalho.gov.br/wp-content/uploads/2026/10/Resolucao-Codefat-MTE-no-1045-de-8-de-outubro-de-2026-Altera-a-1027-Prazo-SDPA.pdf";
const URL_CODEFAT_1027 =
  "https://portalfat.trabalho.gov.br/wp-content/uploads/2026/10/Resolucao-no-1027-de-10.11.2025-SDPA.pdf";

const ZAP_AJUDA = `https://wa.me/5598996094477?text=${encodeURIComponent(
  "Olá! Vi o guia do Seguro-Defeso no Radar da Pesca e preciso de ajuda.",
)}`;

export const Route = createFileRoute("/seguro-defeso")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESC },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: PAGE_URL },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: HERO_IMAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESC },
      { name: "twitter:image", content: HERO_IMAGE_URL },
      {
        "script:ld+json": {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Guia completo do Seguro-Defeso",
          description: PAGE_DESC,
          inLanguage: "pt-BR",
          datePublished: ATUALIZADO_ISO,
          dateModified: ATUALIZADO_ISO,
          mainEntityOfPage: PAGE_URL,
          publisher: { "@type": "NewsMediaOrganization", name: SITE_NAME, url: SITE_URL },
        },
      },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  }),
  component: GuiaSeguroDefesoPage,
});

const INDICE: [string, string][] = [
  ["o-que-e", "O que é o Seguro-Defeso"],
  ["quem-tem-direito", "Quem tem direito"],
  ["documentos", "Documentos e comprovações"],
  ["valor", "Valor e parcelas"],
  ["prazo", "Prazo para pedir"],
  ["como-pedir", "Como pedir, passo a passo"],
  ["pendente-ou-negado", "Pedido pendente ou negado"],
  ["por-que-nao-recebi", "Por que não recebi?"],
  ["perguntas", "Perguntas frequentes"],
  ["fontes", "Fontes oficiais"],
];

const MOTIVOS: { motivo: string; fazer: string; onde: string }[] = [
  {
    motivo: "RGP vencido, suspenso, com menos de 1 ano ou categoria errada",
    fazer: "Regularizar o RGP artesanal e anexar a comprovação no recurso",
    onde: "MPA / sistema do RGP; recurso no MTE",
  },
  {
    motivo: "REAP não entregue",
    fazer: "Entregar/regularizar o REAP exigido e guardar o comprovante",
    onde: "Sistema do MPA; recurso no MTE",
  },
  {
    motivo: "Faltam notas fiscais ou contribuição",
    fazer: "Juntar notas de pelo menos 6 dos 12 meses ou comprovantes mensais",
    onde: "Comprador/entidade; recurso no MTE",
  },
  {
    motivo: "Residência fora da área do defeso ou comprovante antigo",
    fazer: "Apresentar comprovante recente de município abrangido ou limítrofe",
    onde: "Recurso no MTE",
  },
  {
    motivo: "Outra renda, emprego ou benefício contínuo no cadastro",
    fazer:
      "Se for erro, comprovar o fim/inexistência; se for real, o benefício pode não ser devido",
    onde: "Órgão do cadastro; recurso no MTE",
  },
  {
    motivo: "CadÚnico ou biometria pendente",
    fazer: "Atualizar CadÚnico e regularizar biometria",
    onde: "CRAS/prefeitura; órgão de identificação",
  },
  {
    motivo: "Pedido fora do prazo ou no órgão errado",
    fazer: "Conferir a data de início do defeso: MTE a partir de 01/11/2025; INSS antes",
    onde: "MTE ou INSS, conforme o defeso",
  },
  {
    motivo: "Entrevista presencial não realizada",
    fazer: "Verificar convocação e procurar atendimento para remarcar/orientação",
    onde: "Posto do MTE",
  },
];

const PERGUNTAS: [string, string][] = [
  [
    "Posso pescar ou trabalhar em outra coisa recebendo?",
    "Não. Durante o defeso, o beneficiário não pode exercer a pesca proibida nem outra atividade remunerada que descaracterize sua condição de pescador artesanal. Começar atividade remunerada pode cancelar o benefício.",
  ],
  [
    "Recebo Bolsa Família. Perco o Seguro-Defeso?",
    "Programas de transferência de renda previstos em lei são exceção à regra do benefício contínuo. Mesmo assim, mantenha o CadÚnico atualizado e confira sua situação no canal oficial.",
  ],
  [
    "Tenho aposentadoria ou BPC. Posso receber junto?",
    "Em regra, não: benefício previdenciário ou assistencial contínuo impede o Seguro-Defeso, exceto pensão por morte, auxílio-acidente e transferências de renda previstas em lei.",
  ],
  [
    "Meu RGP tem menos de 1 ano. Posso pedir?",
    "Não para este defeso. O RGP artesanal precisa ter pelo menos 1 ano na data do pedido. Regularize e se prepare para o próximo período.",
  ],
  [
    "Perdi o prazo. Ainda consigo?",
    "Só se houver prazo extra oficial, por exemplo quando o órgão muda a área ou a regra do defeso. Confira no MTE antes de pagar qualquer pessoa que prometa “reabrir” seu prazo.",
  ],
  [
    "Quem decide meu caso?",
    "O MTE, para defesos a partir de 01/11/2025, e o INSS, para defesos anteriores. Este guia informa; ele não concede benefício.",
  ],
];

function Secao({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section
      id={id}
      className="mt-6 scroll-mt-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 className="text-2xl font-bold text-card-foreground">{titulo}</h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function LinkOficial({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
    >
      {children}
      <ArrowUpRight className="h-4 w-4 shrink-0" />
    </a>
  );
}

function GuiaSeguroDefesoPage() {
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Guia completo do Seguro-Defeso (quem tem direito, prazo, documentos e recurso): ${PAGE_URL}?utm_source=whatsapp&utm_medium=social`,
  )}`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o Radar da Pesca
          </Link>
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            <Share2 className="h-3.5 w-3.5" />
            Compartilhar no WhatsApp
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Guia do Pescador • Seguro-Defeso
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight text-foreground sm:text-5xl">
          Guia completo do Seguro-Defeso
        </h1>
        <p className="mt-3">
          <span className="inline-block rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
            Atualizado em {ATUALIZADO_EM}
          </span>
        </p>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Quem tem direito, documentos, valor, prazo para pedir, passo a passo, recurso e os motivos
          mais comuns de o pagamento não sair.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a
            href={URL_MTE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground hover:opacity-90"
          >
            Fazer o pedido no canal oficial (MTE)
            <ArrowUpRight className="h-5 w-5" />
          </a>
          <a
            href={ZAP_AJUDA}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-whatsapp px-6 py-4 text-base font-bold text-whatsapp-foreground hover:opacity-90"
          >
            <MessageCircle className="h-5 w-5" />
            Preciso de ajuda no WhatsApp
          </a>
        </div>

        <nav
          aria-label="Neste guia"
          className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Neste guia
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-base sm:columns-2 sm:gap-8">
            {INDICE.map(([id, nome]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-primary hover:underline">
                  {nome}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Secao id="o-que-e" titulo="O que é o Seguro-Defeso?">
          <p>
            O Seguro-Defeso é o seguro-desemprego do pescador profissional artesanal. Ele paga 1
            salário mínimo por mês durante o defeso, que é o período em que a pesca de determinada
            espécie fica proibida para proteger a reprodução. A lei que criou o benefício é a Lei nº
            10.779/2003.
          </p>
          <p>
            O defeso não é igual no Brasil inteiro. Cada espécie, rio, bacia e região tem seu
            período, definido em portaria. Por isso, confira sempre o defeso da sua cidade e da
            espécie que você pesca.
          </p>
          <div className="rounded-xl border border-sunset/50 bg-accent p-4 text-accent-foreground">
            <p>
              <strong>Atenção à mudança:</strong> para defesos iniciados a partir de 01/11/2025,
              quem recebe e analisa o pedido é o Ministério do Trabalho e Emprego (MTE), pelo
              aplicativo Carteira de Trabalho Digital ou pelo Portal Emprega Brasil. Defesos
              iniciados antes dessa data continuam tratados pelo INSS, conforme as regras da época.
            </p>
          </div>
        </Secao>

        <Secao id="quem-tem-direito" titulo="Quem tem direito?">
          <p>Tem direito o pescador profissional artesanal que cumprir todos os requisitos:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Estar inscrito no Registro Geral da Atividade Pesqueira (RGP), categoria artesanal, há
              pelo menos 1 ano na data do pedido e com o registro atualizado;
            </li>
            <li>
              Ter pescado de forma ininterrupta, sozinho ou em regime de economia familiar, entre o
              defeso anterior e o atual, ou nos 12 meses antes do defeso atual — o que for menor;
            </li>
            <li>Ter a pesca como principal meio de vida, sem outra fonte de renda;</li>
            <li>
              Morar em município abrangido pelo defeso ou em município limítrofe à área definida no
              ato que criou o defeso;
            </li>
            <li>
              Não receber benefício previdenciário ou assistencial contínuo, exceto pensão por
              morte, auxílio-acidente e programas de transferência de renda previstos em lei;
            </li>
            <li>
              Comprovar a venda do pescado e a contribuição previdenciária, e entregar o relatório
              da atividade pesqueira (REAP), conforme abaixo;
            </li>
            <li>
              Ter registro biométrico, inscrição no CadÚnico e conta gov.br para fazer o pedido.
            </li>
          </ul>
        </Secao>

        <Secao id="documentos" titulo="Documentos e comprovações">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>RGP artesanal</strong> atualizado, emitido há pelo menos 1 ano;
            </li>
            <li>
              <strong>Notas fiscais</strong> de venda do pescado a empresa, com o valor da
              contribuição previdenciária, de pelo menos 6 dos 12 meses anteriores ao início do
              defeso; quem vendeu a pessoa física apresenta os comprovantes de contribuição
              previdenciária mensal dos meses de pesca;
            </li>
            <li>
              <strong>Comprovante de residência</strong> recente, emitido depois do fim do defeso
              anterior, mostrando moradia em município abrangido ou limítrofe;
            </li>
            <li>
              <strong>REAP</strong> — Relatório de Exercício da Atividade Pesqueira. Em 2026, para
              conceder o benefício, é exigido o REAP referente a 2025; os relatórios de 2021 a 2025
              podem ser regularizados até 31/12/2026, conforme a Lei nº 15.399/2026;
            </li>
            <li>
              <strong>Biometria</strong> registrada (pode ser conferida pelas bases oficiais, como a
              do Tribunal Superior Eleitoral e a da CNH, até a plena implantação da Carteira de
              Identidade Nacional);
            </li>
            <li>
              <strong>CadÚnico</strong> — inscrição obrigatória, mas sem limite de renda para ter
              acesso ao Seguro-Defeso;
            </li>
            <li>
              <strong>Conta gov.br</strong> ativa, com senha só sua.
            </li>
          </ul>
          <p>
            RGP suspenso?{" "}
            <Link
              to="/guia/rgp-suspenso-reativacao"
              className="font-semibold text-primary hover:underline"
            >
              Veja como reativar
            </Link>
            .
          </p>
        </Secao>

        <Secao id="valor" titulo="Valor e parcelas">
          <p>
            Cada parcela vale 1 salário mínimo. Em 2026, o salário mínimo é R$ 1.621,00. O número de
            parcelas acompanha a duração do defeso, respeitado o limite legal. Só é pago um
            Seguro-Defeso por ano, mesmo se houver defesos de espécies diferentes. A primeira
            parcela sai em até 30 dias do início do defeso ou, se o pedido for feito depois, em até
            30 dias do pedido; as seguintes, a cada 30 dias, após a habilitação.
          </p>
        </Secao>

        <Secao id="prazo" titulo="Prazo para pedir">
          <p>
            Pela Resolução CODEFAT nº 1.045/2026, o pedido pode ser feito de{" "}
            <strong>30 dias antes até 90 dias depois do início do defeso</strong>. Se o defeso durar
            até 90 dias, o pedido pode ser feito até o último dia do defeso.
          </p>
          <div className="flex items-start gap-3 rounded-xl border border-sunset/50 bg-accent p-4 text-accent-foreground">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Não deixe para o fim: documento faltando perto do prazo final pode fazer você perder o
              benefício.
            </p>
          </div>
        </Secao>

        <Secao id="como-pedir" titulo="Como pedir, passo a passo">
          <h3 className="text-lg font-bold">Defeso iniciado a partir de 01/11/2025 — MTE</h3>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Confira antes: RGP atualizado há pelo menos 1 ano, CadÚnico, biometria, REAP e
              notas/comprovantes separados.
            </li>
            <li>
              Abra o aplicativo Carteira de Trabalho Digital ou o Portal Emprega Brasil e entre com
              sua conta gov.br.
            </li>
            <li>Procure o serviço do Seguro-Desemprego do Pescador Artesanal (Seguro-Defeso).</li>
            <li>
              Confira seus dados, informe o defeso, anexe os documentos pedidos e confirme a
              declaração.
            </li>
            <li>
              Guarde o comprovante/protocolo e acompanhe o andamento no mesmo aplicativo ou portal.
              Abra com frequência: exigência e resultado são avisados por meio digital.
            </li>
            <li>
              Se sua cidade for selecionada para entrevista presencial, compareça no local e data
              informados e depois confirme o “De acordo” na Carteira de Trabalho Digital, quando
              solicitado.{" "}
              <Link
                to="/entrevista-seguro-defeso"
                className="font-semibold text-primary hover:underline"
              >
                Veja as cidades com entrevista
              </Link>
              .
            </li>
            <li>Se tiver dificuldade com o digital, procure um posto de atendimento do MTE.</li>
          </ol>
          <h3 className="pt-2 text-lg font-bold">Defeso iniciado antes de 01/11/2025 — INSS</h3>
          <p>
            Pedidos e recursos desses defesos seguem com o INSS, pelas regras e canais da época. Não
            refaça pedido novo no MTE para defeso antigo sem orientação oficial: isso pode atrasar a
            análise.
          </p>
        </Secao>

        <Secao id="pendente-ou-negado" titulo="Se o pedido ficar pendente ou for negado">
          <ul className="list-disc space-y-2 pl-5">
            <li>Leia o motivo exato no aplicativo/portal. Não recorra “no escuro”.</li>
            <li>
              Você tem 120 dias, contados da notificação, para recorrer ou cumprir exigência,
              conforme as regras do CODEFAT em vigor. Confira sempre o prazo escrito na sua
              notificação.
            </li>
            <li>
              O recurso é gratuito e feito pelo mesmo canal oficial, com justificativa e documento
              que responda ao motivo da negativa.
            </li>
            <li>
              Se o problema for erro de cadastro ou de biometria, peça a revisão pelos canais
              oficiais; a lei prevê revisão gratuita para falha cadastral ou biométrica.
            </li>
            <li>Guarde protocolo, prints com data e cópia de tudo que enviar.</li>
          </ul>
        </Secao>

        <Secao id="por-que-nao-recebi" titulo="Por que não recebi? Motivos comuns">
          <div className="grid gap-3">
            {MOTIVOS.map((m) => (
              <div key={m.motivo} className="rounded-xl border border-border bg-background p-4">
                <p className="font-bold text-foreground">{m.motivo}</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                  <dt className="font-semibold text-muted-foreground">O que fazer</dt>
                  <dd>{m.fazer}</dd>
                  <dt className="font-semibold text-muted-foreground">Onde</dt>
                  <dd>{m.onde}</dd>
                </dl>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-4">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <p>
              <strong>Cuidado com golpes:</strong> o pedido é gratuito e feito só nos canais
              oficiais. Nunca passe sua senha do gov.br para ninguém, nem pague para “liberar”
              parcela. Desconfie de link recebido por mensagem pedindo senha, código ou pagamento.
            </p>
          </div>
        </Secao>

        <Secao id="perguntas" titulo="Perguntas frequentes">
          <div className="divide-y divide-border">
            {PERGUNTAS.map(([pergunta, resposta], i) => (
              <details key={pergunta} open={i === 0} className="py-3">
                <summary className="cursor-pointer text-base font-bold text-foreground">
                  {pergunta}
                </summary>
                <p className="mt-2 text-muted-foreground">{resposta}</p>
              </details>
            ))}
          </div>
        </Secao>

        <Secao id="fontes" titulo={`Fontes oficiais — conferidas em ${ATUALIZADO_EM}`}>
          <ul className="list-disc space-y-2 break-words pl-5">
            <li>
              <LinkOficial href={URL_MTE}>
                MTE — Seguro-Desemprego do Pescador Artesanal
              </LinkOficial>
            </li>
            <li>
              <LinkOficial href={URL_MPA_PRAZO}>
                MPA — prazo ampliado (Resolução CODEFAT nº 1.045/2026)
              </LinkOficial>
            </li>
            <li>
              <LinkOficial href={URL_CODEFAT_1045}>Resolução CODEFAT/MTE nº 1.045/2026</LinkOficial>
            </li>
            <li>
              <LinkOficial href={URL_CODEFAT_1027}>Resolução CODEFAT/MTE nº 1.027/2025</LinkOficial>
            </li>
            <li>
              Lei nº 10.779/2003, com alterações das Leis nº 15.265/2025 e nº 15.399/2026 (texto
              atualizado no Planalto).
            </li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Regras podem mudar por lei, portaria ou resolução. Antes de pedir ou recorrer, confirme
            prazo e documentos no canal oficial.
          </p>
        </Secao>

        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          Este guia é informativo. O Radar da Pesca não concede benefício, não faz o pedido pelo
          pescador e nunca pede senha do gov.br.
        </p>
        <SeloFonte
          className="mt-6"
          atualizadoEm={ATUALIZADO_EM}
          fontes={[
            { nome: "MTE — Seguro-Desemprego do Pescador Artesanal", url: URL_MTE },
            { nome: "Resolução CODEFAT/MTE nº 1.045/2026", url: URL_CODEFAT_1045 },
          ]}
        />
      </main>

      <AquaCadastroBanner />
      <WhatsAppFloatingButton />
    </div>
  );
}
