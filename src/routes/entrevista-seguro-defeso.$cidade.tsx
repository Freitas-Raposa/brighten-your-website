import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SeloFonte } from "@/components/SeloFonte";
import { ArrowLeft, ArrowUpRight, Share2 } from "lucide-react";
import { AquaCadastroBanner, WhatsAppFloatingButton } from "@/components/AquaCadastroPromo";
import {
  CartaoPublicacao,
  CiclosEntrevista,
  NoticiasCidade,
} from "@/components/AcompanhamentoDefeso";
import {
  CICLO_ATUAL,
  REFERENCIAS_CONFERIDAS_EM,
  ciclosDaCidade,
  cicloAtualPublicado,
  findMunicipioBySlug,
  publicacoesDaCidade,
} from "@/lib/acompanhamento";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

function textos(city: string, slug: string) {
  const url = `${SITE_URL}/entrevista-seguro-defeso/${slug}`;
  const title = `Entrevista do Seguro-Defeso em ${city} (MA): vai ter? — ${SITE_NAME}`;
  const desc = `Situação da entrevista do Seguro-Defeso em ${city}, Maranhão: ciclos anteriores, ciclo ${CICLO_ATUAL}, editais da Fundacentro e notícias, sempre com a fonte oficial.`;
  return { url, title, desc };
}

/** Resumo de uma frase sobre a cidade — só com o que está em publicação oficial. */
function resumo(city: string): string {
  const atual = cicloAtualPublicado();
  const partes: string[] = [];
  if (atual?.municipiosMA) {
    partes.push(
      atual.municipiosMA.includes(city)
        ? `${city} está na lista oficial do ciclo ${atual.ciclo} (início ${atual.inicio}, fim ${atual.fim}).`
        : `${city} não está na lista oficial do ciclo ${atual.ciclo}.`,
    );
  } else {
    partes.push(
      `Ainda não saiu publicação oficial com as cidades da entrevista do ciclo ${CICLO_ATUAL}.`,
    );
  }
  const anteriores = ciclosDaCidade(city).filter((c) => c.ciclo !== CICLO_ATUAL);
  if (anteriores.length > 0)
    partes.push(`${city} estava na lista do ciclo ${anteriores.map((c) => c.ciclo).join(", ")}.`);
  return partes.join(" ");
}

export const Route = createFileRoute("/entrevista-seguro-defeso/$cidade")({
  loader: ({ params }) => {
    const city = findMunicipioBySlug(params.cidade);
    if (!city) throw notFound();
    return { city };
  },
  head: ({ params }) => {
    const city = findMunicipioBySlug(params.cidade);
    if (!city)
      return {
        meta: [
          { title: `Cidade não encontrada — ${SITE_NAME}` },
          { name: "robots", content: "noindex" },
        ],
      };
    const { url, title, desc } = textos(city, params.cidade);
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: SITE_NAME },
        { property: "og:locale", content: "pt_BR" },
        { property: "og:image", content: HERO_IMAGE_URL },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: HERO_IMAGE_URL },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: "pt-BR",
            url,
            mainEntity: [
              {
                "@type": "Question",
                name: `Vai ter entrevista do Seguro-Defeso em ${city}?`,
                acceptedAnswer: { "@type": "Answer", text: resumo(city) },
              },
            ],
          }),
        },
      ],
    };
  },
  component: CidadePage,
});

function CidadePage() {
  const { city } = Route.useLoaderData();
  const { cidade } = Route.useParams();
  const { url } = textos(city, cidade);
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Entrevista do Seguro-Defeso em ${city}: veja a situação oficial: ${url}?utm_source=whatsapp&utm_medium=social`,
  )}`;
  const publicacoes = publicacoesDaCidade(city);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/entrevista-seguro-defeso"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Todas as cidades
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

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <p className="text-sm font-semibold text-primary">Seguro-Defeso · Maranhão</p>
        <h1 className="mt-1 text-3xl font-bold leading-tight sm:text-4xl">
          Entrevista do Seguro-Defeso em {city}
        </h1>
        <p className="mt-3 rounded-xl bg-secondary/60 p-4 text-base font-medium leading-relaxed">
          {resumo(city)}
        </p>

        <section className="mt-6">
          <CiclosEntrevista city={city} />
        </section>

        {publicacoes.length > 0 && (
          <section className="mt-6 grid gap-3">
            <h2 className="text-xl font-bold">Outras publicações oficiais que citam {city}</h2>
            {publicacoes.map((pub) => (
              <CartaoPublicacao key={pub.url} pub={pub} destaque={city} />
            ))}
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">Como saber se fui convocado</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Depois do pedido, o sistema do Ministério do Trabalho confere o endereço do pescador. Se{" "}
            {city} foi escolhida, aparece no pedido (Carteira de Trabalho Digital ou Emprega Brasil)
            a mensagem <em>“Aguardando fase presencial obrigatória”</em> com o local de atendimento.
          </p>
          <a
            href="https://empregabrasil.mte.gov.br/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Consultar meu pedido no Emprega Brasil <ArrowUpRight className="h-4 w-4" />
          </a>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-bold">Notícias sobre entrevista do defeso em {city}</h2>
          <p className="text-xs text-muted-foreground">Atualiza sozinho a cada 5 minutos.</p>
          <NoticiasCidade city={city} />
        </section>

        <p className="mt-8 text-sm">
          <Link
            to="/entrevista-seguro-defeso"
            className="font-semibold text-primary hover:underline"
          >
            Ver todas as cidades do Maranhão, normas, Piracema e defeso do camarão
          </Link>
        </p>

        <SeloFonte
          className="mt-6"
          atualizadoEm={REFERENCIAS_CONFERIDAS_EM}
          fontes={[
            ...ciclosDaCidade(city).map((c) => ({ nome: `MTE — ciclo ${c.ciclo}`, url: c.fonte })),
            ...publicacoes.map((p) => ({ nome: `${p.orgao} — ${p.ato}`, url: p.url })),
            {
              nome: "Emprega Brasil — consultar meu pedido",
              url: "https://empregabrasil.mte.gov.br/",
            },
          ]}
        />
      </main>

      <AquaCadastroBanner />
      <WhatsAppFloatingButton />
    </div>
  );
}
