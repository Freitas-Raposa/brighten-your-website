import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import { WHATSAPP_URL, WhatsAppFloatingButton } from "@/components/AquaCadastroPromo";
import { SeloNoticia } from "@/components/SeloNoticia";
import { MESES_GUARDA, dataCurta, dataHora, type FiltroSelo } from "@/lib/arquivo";
import { FILTRO_INICIAL, arquivoQueryOptions } from "@/lib/arquivo-query";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/fishing-news";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const SELOS: [FiltroSelo, string][] = [
  ["todas", "Todas as fontes"],
  ["oficial", "Só fonte oficial"],
  ["nao_confirmada", "Fonte não confirmada"],
];

const PAGE_TITLE = `Notícias anteriores — ${SITE_NAME}`;
const PAGE_DESCRIPTION =
  "Arquivo do Radar da Pesca com busca por palavra: Seguro-Defeso, RGP, portarias, entrevistas e notícias da pesca no Maranhão e no Brasil.";
const CANONICAL_URL = `${SITE_URL}/arquivo`;

export const Route = createFileRoute("/arquivo")({
  loader: ({ context }) => context.queryClient.ensureQueryData(arquivoQueryOptions(FILTRO_INICIAL)),
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESCRIPTION },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL_URL },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: HERO_IMAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESCRIPTION },
      { name: "twitter:image", content: HERO_IMAGE_URL },
    ],
    links: [{ rel: "canonical", href: CANONICAL_URL }],
  }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-foreground">Não foi possível carregar o arquivo</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Tente novamente em instantes."}
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para notícias recentes
      </Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-foreground">Página não encontrada</h1>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para o Radar da Pesca
      </Link>
    </div>
  ),
  component: ArquivoNoticiasPage,
});

function ArquivoNoticiasPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL);
  const [texto, setTexto] = useState("");
  // A primeira página já vem pronta do servidor: aparece na hora e o Google consegue ler.
  const primeira = Route.useLoaderData();
  const { data, isError, isFetching, refetch } = useQuery({
    ...arquivoQueryOptions(filtro),
    ...(filtro === FILTRO_INICIAL ? { initialData: primeira } : {}),
  });

  // Espera a pessoa parar de digitar antes de buscar.
  useEffect(() => {
    const t = setTimeout(() => {
      setFiltro((f) => (f.q === texto.trim() ? f : { ...f, q: texto.trim(), pagina: 1 }));
    }, 350);
    return () => clearTimeout(t);
  }, [texto]);

  const irPara = (pagina: number) => {
    setFiltro((f) => ({ ...f, pagina }));
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para as notícias recentes
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl">
              Notícias anteriores
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Tudo o que já passou pelo Radar fica guardado aqui: notícia comum por {MESES_GUARDA}{" "}
              meses e publicação oficial sem prazo.
            </p>
          </div>
          <div className="relative w-full sm:max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Ex.: protesto, MP 1.323, Raposa"
              aria-label="Buscar no arquivo de notícias"
              className="w-full rounded-full border border-input bg-background py-3 pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <section
          aria-label="Filtros do arquivo"
          className="flex flex-col gap-3 border-b border-border pb-5"
        >
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {CATEGORY_ORDER.map((categoria) => (
              <button
                key={categoria}
                type="button"
                aria-pressed={filtro.categoria === categoria}
                onClick={() => setFiltro((f) => ({ ...f, categoria, pagina: 1 }))}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  filtro.categoria === categoria
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
                }`}
              >
                {CATEGORY_LABELS[categoria]}
              </button>
            ))}
          </div>
          <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
            Mostrar
            <select
              value={filtro.selo}
              onChange={(e) =>
                setFiltro((f) => ({ ...f, selo: e.target.value as FiltroSelo, pagina: 1 }))
              }
              className="rounded-lg border border-input bg-card px-3 py-2 text-sm"
            >
              {SELOS.map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
        </section>

        {isError ? (
          <section className="py-16 text-center">
            <h2 className="text-xl font-bold">Não foi possível abrir o arquivo agora</h2>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Tentar de novo
            </button>
          </section>
        ) : !data ? (
          <p className="py-16 text-center text-muted-foreground">Carregando notícias...</p>
        ) : data.total === 0 ? (
          <section className="py-16 text-center">
            <h2 className="text-xl font-bold text-foreground">Nenhuma notícia encontrada</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Tente outra palavra ou limpe os filtros. O arquivo começou em 25/12/2026.
            </p>
            <button
              type="button"
              onClick={() => {
                setTexto("");
                setFiltro(FILTRO_INICIAL);
              }}
              className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Limpar busca e filtros
            </button>
          </section>
        ) : (
          <section aria-label="Lista de notícias guardadas" className="mt-6" aria-busy={isFetching}>
            <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
              {data.total === 1 ? "1 notícia" : `${data.total.toLocaleString("pt-BR")} notícias`}
              {data.paginas > 1 && ` • página ${data.pagina} de ${data.paginas}`}
            </p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.itens.map((n) => (
                <li key={n.id}>
                  <a
                    href={n.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <SeloNoticia selo={n.selo} />
                      <span className="font-semibold text-primary">
                        {CATEGORY_LABELS[n.categoria]}
                      </span>
                    </div>
                    <h2 className="mt-3 break-words text-lg font-bold leading-snug text-card-foreground group-hover:text-primary">
                      {n.titulo}
                    </h2>
                    <p className="mt-2 text-sm font-medium">
                      {n.fonte} • publicada em {dataCurta(n.publicadoEm)}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      Guardada no Radar em {dataHora(n.guardadaEm)}
                      {n.saiuEm && (
                        <>
                          <br />
                          Saiu da lista em {dataHora(n.saiuEm)}
                        </>
                      )}
                      {n.naLista && (
                        <>
                          <br />
                          Ainda está na lista
                        </>
                      )}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary">
                      Abrir na fonte original
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            {data.paginas > 1 && (
              <nav aria-label="Páginas do arquivo" className="mt-8 flex justify-center gap-3">
                <button
                  type="button"
                  disabled={data.pagina <= 1 || isFetching}
                  onClick={() => irPara(data.pagina - 1)}
                  className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-primary disabled:opacity-40"
                >
                  Mais novas
                </button>
                <button
                  type="button"
                  disabled={data.pagina >= data.paginas || isFetching}
                  onClick={() => irPara(data.pagina + 1)}
                  className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-primary disabled:opacity-40"
                >
                  Mais antigas
                </button>
              </nav>
            )}
          </section>
        )}

        <aside className="mt-10 rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">Fonte oficial</strong> é notícia de órgão público.{" "}
            <strong className="text-foreground">Fonte não confirmada</strong> quer dizer que o site
            de origem não respondeu, que a matéria não foi encontrada ou que o assunto (benefício,
            RGP, entrevista ou portaria) só saiu na imprensa: confira no órgão oficial antes de
            decidir.
          </p>
          <p className="mt-2">
            As matérias são dos veículos citados; o Radar guarda só título, fonte, data e link. Viu
            um erro ou quer pedir a retirada de uma notícia?{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Fale com a gente pelo WhatsApp
            </a>
            .
          </p>
        </aside>
      </main>

      <WhatsAppFloatingButton />
    </div>
  );
}
