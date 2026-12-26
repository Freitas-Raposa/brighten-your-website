import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, FileText, MapPin, Search } from "lucide-react";
import { SeloNaoConfirmada } from "@/components/SeloNoticia";
import { CompartilharWhatsApp } from "@/components/CompartilharWhatsApp";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { MUNICIPIOS_MA, citySlug, mentionsCity, normalizeCity } from "@/lib/acompanhamento";
import { DEFESOS, ESTADOS, formatarDiaMes, nomeEstado } from "@/lib/defesos";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  fishingNewsQueryOptions,
  formatPublishedDate,
  sortNewestFirst,
  type NewsCategory,
} from "@/lib/fishing-news";
import { PAGINAS_DO_SITE } from "@/lib/paginas";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const URL = `${SITE_URL}/busca`;
const TITULO = `Buscar no Radar da Pesca — notícias, cidades e guias — ${SITE_NAME}`;
const DESC =
  "Ache notícias da pesca, sua cidade, defesos e guias do Seguro-Defeso, com filtro por estado, cidade e assunto.";

interface Busca {
  q?: string | undefined;
  estado?: string | undefined;
  assunto?: NewsCategory | undefined;
}

export const Route = createFileRoute("/busca")({
  validateSearch: (s: Record<string, unknown>): Busca => {
    const out: Busca = {};
    if (typeof s["q"] === "string" && s["q"]) out.q = (s["q"] as string).slice(0, 100);
    if (typeof s["estado"] === "string" && ESTADOS.some((e) => e.sigla === s["estado"]))
      out.estado = s["estado"] as string;
    if (CATEGORY_ORDER.includes(s["assunto"] as NewsCategory) && s["assunto"] !== "todas")
      out.assunto = s["assunto"] as NewsCategory;
    return out;
  },
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: BuscaPage,
});

function contem(texto: string, termos: string[]): boolean {
  const t = ` ${normalizeCity(texto)} `;
  return termos.every((w) => t.includes(w));
}

function BuscaPage() {
  const bruto = Route.useSearch();
  const busca = {
    q: bruto.q ?? "",
    estado: bruto.estado ?? "",
    assunto: bruto.assunto ?? ("todas" as NewsCategory),
  };
  const navigate = Route.useNavigate();
  const [rascunho, setRascunho] = useState(busca.q);
  const noticias = useQuery(fishingNewsQueryOptions);

  const termos = useMemo(
    () =>
      normalizeCity(busca.q)
        .split(" ")
        .filter((w) => w.length > 1),
    [busca.q],
  );
  const nomeUF = busca.estado ? normalizeCity(nomeEstado(busca.estado)) : "";

  const paginas = termos.length
    ? PAGINAS_DO_SITE.filter((p) => contem(`${p.titulo} ${p.resumo} ${p.palavras}`, termos))
    : [];
  const cidades =
    termos.length && (!busca.estado || busca.estado === "MA")
      ? MUNICIPIOS_MA.filter((c) => normalizeCity(c).includes(normalizeCity(busca.q))).slice(0, 12)
      : [];
  const defesos = DEFESOS.filter(
    (d) =>
      (!busca.estado || d.estados.includes(busca.estado)) &&
      (termos.length
        ? contem(
            `${d.titulo} ${d.area} ${d.ato} defeso ${d.estados.map(nomeEstado).join(" ")}`,
            termos,
          )
        : Boolean(busca.estado)),
  );
  const artigos = useMemo(() => {
    const lista = noticias.data?.articles ?? [];
    return sortNewestFirst(
      lista.filter((a) => {
        if (busca.assunto !== "todas" && a.category !== busca.assunto) return false;
        const texto = `${a.title} ${a.summary} ${a.source}`;
        if (termos.length && !contem(texto, termos)) return false;
        if (
          nomeUF &&
          !mentionsCity(texto, nomeEstado(busca.estado)) &&
          !(busca.estado === "MA" && a.category === "maranhao")
        )
          return false;
        return true;
      }),
    ).slice(0, 30);
  }, [noticias.data, busca.assunto, termos, nomeUF, busca.estado]);

  const nada =
    termos.length > 0 && paginas.length + cidades.length + defesos.length + artigos.length === 0;

  return (
    <PaginaSimples titulo={TITULO} url={URL}>
      <h1 className="text-3xl font-bold">Buscar no Radar da Pesca</h1>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({ search: (s: Busca) => ({ ...s, q: rascunho.trim() || undefined }) });
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
          <input
            type="search"
            value={rascunho}
            onChange={(e) => setRascunho(e.target.value)}
            placeholder="Ex.: Raposa, camarão, RGP, recurso"
            aria-label="O que você procura?"
            className="w-full rounded-2xl border border-input bg-card py-3 pl-10 pr-3 text-base"
          />
        </div>
        <button
          type="submit"
          className="rounded-2xl bg-primary px-5 text-base font-bold text-primary-foreground"
        >
          Buscar
        </button>
      </form>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Estado
          <select
            value={busca.estado}
            onChange={(e) =>
              void navigate({
                search: (s: Busca) => ({ ...s, estado: e.target.value || undefined }),
              })
            }
            className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
          >
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e.sigla} value={e.sigla}>
                {e.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Assunto
          <select
            value={busca.assunto}
            onChange={(e) =>
              void navigate({
                search: (s: Busca) => ({
                  ...s,
                  assunto:
                    e.target.value === "todas" ? undefined : (e.target.value as NewsCategory),
                }),
              })
            }
            className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
          >
            {CATEGORY_ORDER.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {nada && (
        <p className="mt-6 rounded-2xl bg-muted p-4">
          Nada encontrado para “{busca.q}”. Tente uma palavra só (ex.: “camarão”) ou o nome da
          cidade.
        </p>
      )}

      {(paginas.length > 0 || cidades.length > 0) && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">Páginas e cidades</h2>
          <ul className="mt-2 grid gap-2">
            {paginas.map((p) => (
              <li key={p.caminho}>
                <a
                  href={p.caminho}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary/40"
                >
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span>
                    <span className="block font-bold">{p.titulo}</span>
                    <span className="block text-sm text-muted-foreground">{p.resumo}</span>
                  </span>
                </a>
              </li>
            ))}
            {cidades.map((c) => (
              <li key={c}>
                <Link
                  to="/entrevista-seguro-defeso/$cidade"
                  params={{ cidade: citySlug(c) }}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary/40"
                >
                  <MapPin className="h-5 w-5 shrink-0 text-primary" />
                  <span className="font-bold">{c} (MA)</span>
                  <span className="text-sm text-muted-foreground">— entrevista e notícias</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {defesos.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">Defesos</h2>
          <ul className="mt-2 grid gap-2">
            {defesos.map((d) => (
              <li key={d.id} className="rounded-xl border border-border bg-card p-3">
                <p className="font-bold">{d.titulo}</p>
                <p className="text-sm text-muted-foreground">
                  {formatarDiaMes(d.inicio)} a {formatarDiaMes(d.fim)} · {d.estados.join(", ")} ·{" "}
                  {d.ato}
                </p>
              </li>
            ))}
          </ul>
          <Link
            to="/calendario-defesos"
            className="mt-2 inline-block text-sm font-semibold text-primary underline"
          >
            Ver o calendário completo
          </Link>
        </section>
      )}

      <section className="mt-6">
        <h2 className="text-lg font-bold">
          Notícias {busca.assunto !== "todas" ? `— ${CATEGORY_LABELS[busca.assunto]}` : ""}
        </h2>
        {noticias.isPending ? (
          <p className="mt-2 text-sm text-muted-foreground">Carregando notícias…</p>
        ) : artigos.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Nenhuma notícia recente com esse filtro.
          </p>
        ) : (
          <ul className="mt-2 grid gap-3">
            {artigos.map((a) => (
              <li key={a.id} className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-primary">{CATEGORY_LABELS[a.category]}</span>
                  {a.official && " • Fonte oficial"} • {formatPublishedDate(a.publishedAt)} •{" "}
                  {a.source}
                </p>
                {a.naoConfirmada && (
                  <p className="mt-2 text-xs">
                    <SeloNaoConfirmada />
                  </p>
                )}
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex items-start justify-between gap-2 font-bold hover:text-primary"
                >
                  {a.title}
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </a>
                <CompartilharWhatsApp
                  titulo={a.title}
                  url={a.url}
                  pequeno
                  texto="Compartilhar"
                  className="mt-2"
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </PaginaSimples>
  );
}
