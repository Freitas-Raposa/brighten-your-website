import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, History, RefreshCw, Search } from "lucide-react";
import heroImage from "@/assets/radar-pesca-hero.jpg";
import {
  ADVERTISE_WHATSAPP_URL,
  AQUACADASTRO_URL,
  AquaCadastroBanner,
  AquaCadastroCard,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  WhatsAppFloatingButton,
} from "@/components/AquaCadastroPromo";
import { DefesoRgpGuide } from "@/components/DefesoRgpGuide";
import { SiteAssistant } from "@/components/SiteAssistant";
import { PortariasSearch } from "@/components/PortariasSearch";
import { AcompanhamentoDefeso } from "@/components/AcompanhamentoDefeso";
import { PropagandaSection } from "@/components/PropagandaSection";
import { AnuncieAqui } from "@/components/AnuncieAqui";
import { AjudaPescador } from "@/components/AjudaPescador";
import { portariasQueryOptions } from "@/lib/portarias-query";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  FALLBACK_NEWS_DAYS,
  RECENT_NEWS_DAYS,
  fishingNewsQueryOptions,
  formatPublishedDate,
  prioritizeArticles,
  splitRecentAndArchivedArticles,
  type NewsCategory,
} from "@/lib/fishing-news";
import { HERO_IMAGE_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_TITLE = `${SITE_NAME} — Notícias de Pesca em um só lugar`;
const CANONICAL_URL = `${SITE_URL}/`;

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(fishingNewsQueryOptions),
      context.queryClient.ensureQueryData(portariasQueryOptions()),
    ]);
  },
  head: () => ({
    meta: [
      { name: "google-site-verification", content: "jO8QfOeKJyEjBA8kYmeuCw6hogU68dMC9FAycfkpGZE" },
      { title: PAGE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL_URL },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: HERO_IMAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: HERO_IMAGE_URL },
      {
        "script:ld+json": {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "NewsMediaOrganization",
              "@id": `${SITE_URL}/#organizacao`,
              name: SITE_NAME,
              url: SITE_URL,
              description: SITE_DESCRIPTION,
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#site`,
              url: SITE_URL,
              name: SITE_NAME,
              description: SITE_DESCRIPTION,
              inLanguage: "pt-BR",
              publisher: { "@id": `${SITE_URL}/#organizacao` },
            },
            {
              "@type": "CollectionPage",
              "@id": `${SITE_URL}/#pagina`,
              url: CANONICAL_URL,
              name: PAGE_TITLE,
              description: SITE_DESCRIPTION,
              inLanguage: "pt-BR",
              isPartOf: { "@id": `${SITE_URL}/#site` },
            },
          ],
        },
      },
    ],
    links: [{ rel: "canonical", href: CANONICAL_URL }],
  }),
  component: RadarDaPescaHome,
});

function RadarDaPescaHome() {
  const { data, isFetching, refetch } = useSuspenseQuery(fishingNewsQueryOptions);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>("todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [verMais, setVerMais] = useState(false);

  const { recentArticles, archivedCount, usingFallback } = useMemo(() => {
    const { recent, archived } = splitRecentAndArchivedArticles(data.articles);
    // Sem notícias nos últimos 3 dias: mostra só as de até 15 dias (nunca as de meses atrás).
    const fallbackCutoff = Date.now() - FALLBACK_NEWS_DAYS * 24 * 60 * 60 * 1000;
    const usingFallback = recent.length === 0;
    const pool = usingFallback
      ? data.articles.filter((article) => new Date(article.publishedAt).getTime() >= fallbackCutoff)
      : recent;
    const query = searchTerm.trim().toLowerCase();
    const filtered = pool.filter((article) => {
      const matchesCategory =
        selectedCategory === "todas" || article.category === selectedCategory;
      const matchesQuery =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        article.source.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
    return {
      recentArticles: prioritizeArticles(filtered),
      archivedCount: archived.length,
      usingFallback,
    };
  }, [data.articles, selectedCategory, searchTerm]);

  const featured = recentArticles[0];
  const restArticles = recentArticles.slice(1);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="relative min-h-[34vh] w-full overflow-hidden sm:min-h-[48vh]">
        <img
          src={heroImage}
          alt="Pescador lançando tarrafa no rio ao pôr do sol com barcos de madeira"
          width={1920}
          height={1088}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-hero-overlay/90 via-hero-overlay/45 to-hero-overlay/30" />

        <div className="relative mx-auto flex min-h-[34vh] max-w-6xl flex-col justify-between px-4 py-5 sm:min-h-[48vh] sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-lg font-bold tracking-tight text-hero-foreground">
              Radar da Pesca
            </span>
            <div className="flex items-center gap-2">
              <a
                href={ADVERTISE_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-hero-foreground/30 bg-hero-overlay/40 px-3.5 py-2 text-sm font-semibold text-hero-foreground backdrop-blur-sm transition-colors hover:bg-hero-overlay/65"
              >
                Anuncie aqui
              </a>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-2 rounded-full bg-sunset px-4 py-2 text-sm font-semibold text-sunset-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                {isFetching ? "Atualizando..." : "Atualizar notícias"}
              </button>
            </div>
          </div>

          <div className="max-w-2xl pb-4 pt-8 sm:pb-8 sm:pt-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
              Portal de Notícias
            </p>
            <h1 className="mt-2 text-4xl font-bold leading-[1.05] tracking-tight text-hero-foreground sm:text-6xl lg:text-7xl">
              Radar da Pesca
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-hero-foreground/85 sm:text-lg">
              Notícias da pesca de todo o Brasil — Seguro-Defeso, RGP, leis na Câmara e no Senado, piscicultura e pesca esportiva — com destaque para o Maranhão.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <section aria-label="Filtros e busca" className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {CATEGORY_ORDER.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent"
                  }`}
                >
                  {CATEGORY_LABELS[category]}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar assunto ou fonte..."
              aria-label="Buscar notícias de pesca"
              className="w-full rounded-full border border-input bg-card py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </section>

        {!featured ? (
          <section className="py-16 text-center">
            <h2 className="text-2xl font-bold text-foreground">Nenhuma notícia encontrada</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Tente outro termo de busca ou volte para todas as categorias.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("todas");
                setSearchTerm("");
              }}
              className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Mostrar todas as notícias
            </button>
          </section>
        ) : (
          <>
            <section aria-label="Destaque principal" className="mt-8 border-b border-border pb-8">
              <a
                href={featured.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
                  <span className="rounded-full bg-accent px-3 py-1 font-semibold text-accent-foreground">
                    {CATEGORY_LABELS[featured.category]}
                  </span>
                  <span>{featured.source}</span>
                  {featured.official && (
                    <span className="rounded-full border border-primary/40 px-2 py-0.5 font-semibold text-primary">
                      Fonte oficial
                    </span>
                  )}
                  <span>•</span>
                  <span>{formatPublishedDate(featured.publishedAt)}</span>
                </div>
                <h2 className="mt-4 text-2xl font-bold leading-snug text-card-foreground transition-colors group-hover:text-primary sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
                  {featured.summary}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Ler matéria completa
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </section>

            {restArticles.length > 0 && (
              <section aria-label="Mais notícias de pesca" className="mt-8">
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <h2 className="text-2xl font-bold text-foreground">
                    {selectedCategory === "todas" ? "Maranhão, Brasil e Mundo" : CATEGORY_LABELS[selectedCategory]}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {usingFallback ? `Últimos ${FALLBACK_NEWS_DAYS} dias` : `Últimos ${RECENT_NEWS_DAYS} dias`} • {recentArticles.length}{" "}
                    {recentArticles.length === 1 ? "notícia" : "notícias"}
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {restArticles.slice(0, 2).map((article) => (
                    <a
                      key={article.id}
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-primary">
                            {CATEGORY_LABELS[article.category]}
                            {article.official && " • Fonte oficial"}
                          </span>
                          <span>{formatPublishedDate(article.publishedAt)}</span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold leading-snug text-card-foreground transition-colors group-hover:text-primary">
                          {article.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {article.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium text-muted-foreground">
                        <span className="truncate">{article.source}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </a>
                  ))}

                  <AquaCadastroCard />
                </div>

                {restArticles.length > 2 && !verMais && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVerMais(true)}
                      className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent"
                    >
                      Ver mais notícias ({restArticles.length - 2})
                    </button>
                  </div>
                )}

                {restArticles.length > 2 && verMais && (
                  <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {restArticles.slice(2).map((article) => (
                    <a
                      key={article.id}
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-primary">
                            {CATEGORY_LABELS[article.category]}
                            {article.official && " • Fonte oficial"}
                          </span>
                          <span>{formatPublishedDate(article.publishedAt)}</span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold leading-snug text-card-foreground transition-colors group-hover:text-primary">
                          {article.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {article.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium text-muted-foreground">
                        <span className="truncate">{article.source}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </a>
                  ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}

        <DefesoRgpGuide
          onFilterCongresso={() => setSelectedCategory("congresso")}
          onFilterSeguroDefeso={() => setSelectedCategory("seguro_defeso")}
        />
        <AjudaPescador />
        <AcompanhamentoDefeso />
        <PortariasSearch />

        {archivedCount > 0 && (
        <section aria-label="Arquivo de notícias anteriores" className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-card-foreground">Notícias anteriores</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A página inicial mostra as atualizações dos últimos {RECENT_NEWS_DAYS} dias. Acesse aqui as matérias que ficaram para trás.
            </p>
          </div>
          <Link
            to="/arquivo"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <History className="h-4 w-4" />
            Ver notícias anteriores ({archivedCount})
          </Link>
        </section>
        )}

        {/* Publicidade fica depois das notícias e da ajuda ao pescador. */}
        <div className="mt-12 border-t border-border pt-8">
          <PropagandaSection />
          <AnuncieAqui />
        </div>
      </main>

      <AquaCadastroBanner />

      <footer className="mt-12 border-t border-border bg-muted/40">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 pb-20 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6 sm:pb-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="font-medium text-foreground">Radar da Pesca</p>
            {archivedCount > 0 && (
              <Link to="/arquivo" className="font-medium text-primary hover:underline">
                Notícias anteriores
              </Link>
            )}
            <a
              href={AQUACADASTRO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              AquaCadastro
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
            <a
              href={ADVERTISE_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              Anuncie aqui
            </a>
          </div>
          <p>
            {data.isLive ? "Atualização automática a cada 5 min" : "Busca de notícias indisponível no momento"} •{" "}
            {formatPublishedDate(data.fetchedAt)}
          </p>
        </div>
      </footer>

      <WhatsAppFloatingButton />
      <SiteAssistant />
    </div>
  );
}
