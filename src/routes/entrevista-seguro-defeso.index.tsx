import { createFileRoute, Link } from "@tanstack/react-router";
import { SeloFonte } from "@/components/SeloFonte";
import { ArrowLeft, Share2 } from "lucide-react";
import { AquaCadastroBanner, WhatsAppFloatingButton } from "@/components/AquaCadastroPromo";
import { AcompanhamentoDefeso } from "@/components/AcompanhamentoDefeso";
import {
  CICLOS_ENTREVISTA,
  CICLO_ATUAL,
  MUNICIPIOS_MA,
  REFERENCIAS_CONFERIDAS_EM,
  citySlug,
} from "@/lib/acompanhamento";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_URL = `${SITE_URL}/entrevista-seguro-defeso`;
const PAGE_TITLE = `Entrevista do Seguro-Defeso no Maranhão: cidades, datas e normas — ${SITE_NAME}`;
const PAGE_DESC =
  "Veja se vai ter entrevista do Seguro-Defeso na sua cidade do Maranhão: municípios de cada ciclo, datas de início e fim, editais da Fundacentro, normas do MTE e do Codefat, sempre com a fonte oficial.";

const anterior = CICLOS_ENTREVISTA.find((c) => c.ciclo !== CICLO_ATUAL);

const FAQ = [
  {
    q: "Como saber se vai ter entrevista do Seguro-Defeso na minha cidade?",
    a: "Depois do pedido, o sistema do Ministério do Trabalho confere o endereço do pescador. Se a cidade foi escolhida, aparece no pedido (Carteira de Trabalho Digital ou Emprega Brasil) a mensagem “Aguardando fase presencial obrigatória” com o local de atendimento.",
  },
  {
    q: `Já saiu a lista de cidades da entrevista do ciclo ${CICLO_ATUAL}?`,
    a: `Até agora não há publicação oficial com as cidades, o início e o fim das entrevistas do ciclo ${CICLO_ATUAL}. Quando o MTE ou a Fundacentro publicarem, a lista aparece nesta página.`,
  },
  {
    q: `Quais cidades do Maranhão tiveram entrevista no ciclo ${anterior?.ciclo ?? "anterior"}?`,
    a: anterior?.municipiosMA
      ? `${anterior.municipiosMA.join(", ")}. Início: ${anterior.inicio}. Fim: ${anterior.fim}.`
      : "O órgão não publicou a lista dos municípios do Maranhão.",
  },
];

export const Route = createFileRoute("/entrevista-seguro-defeso/")({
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
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: "pt-BR",
          url: PAGE_URL,
          mainEntity: FAQ.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }),
      },
    ],
  }),
  component: EntrevistaSeguroDefesoPage,
});

function EntrevistaSeguroDefesoPage() {
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Entrevista do Seguro-Defeso no Maranhão: veja sua cidade, datas e normas oficiais: ${PAGE_URL}?utm_source=whatsapp&utm_medium=social`,
  )}`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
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

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          Entrevista do Seguro-Defeso no Maranhão
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{PAGE_DESC}</p>
        <p className="mt-3">
          <Link to="/mapa-entrevistas" className="font-semibold text-primary underline">
            Ver no mapa e tocar na sua cidade
          </Link>
        </p>

        <div className="mt-8">
          <AcompanhamentoDefeso />
        </div>

        <section className="mt-8 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">Perguntas frequentes</h2>
          <dl className="mt-3 space-y-4">
            {FAQ.map((item) => (
              <div key={item.q}>
                <dt className="font-semibold">{item.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Entrevista do Seguro-Defeso por cidade do Maranhão</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Escolha sua cidade para ver a situação dela.
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3 lg:grid-cols-4">
            {MUNICIPIOS_MA.map((name) => (
              <li key={name}>
                <Link
                  to="/entrevista-seguro-defeso/$cidade"
                  params={{ cidade: citySlug(name) }}
                  className="text-primary hover:underline"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <SeloFonte
          className="mt-8"
          atualizadoEm={REFERENCIAS_CONFERIDAS_EM}
          fontes={[
            ...(anterior
              ? [
                  {
                    nome: `MTE — prazo das entrevistas do ciclo ${anterior.ciclo}`,
                    url: anterior.fonte,
                  },
                ]
              : []),
            ...(anterior?.municipiosFonteUrl
              ? [{ nome: "Fundacentro — municípios do programa", url: anterior.municipiosFonteUrl }]
              : []),
          ]}
        />
      </main>

      <AquaCadastroBanner />
      <WhatsAppFloatingButton />
    </div>
  );
}
