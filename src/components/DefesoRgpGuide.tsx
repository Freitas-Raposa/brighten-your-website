import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Landmark, LoaderCircle, Search } from "lucide-react";
import { leisPescaQueryOptions } from "@/lib/leis-query";
import { DICAS_LEIS, camaraBuscaUrl, senadoBuscaUrl } from "@/lib/leis";
import { sugestoesDeBusca } from "@/lib/busca";
import { formatPublishedDate } from "@/lib/fishing-news";

// Datas da planilha oficial de defesos vigentes do MPA (conferida em 09/12/2026).
// Só estes 4 defesos pagam o Seguro-Defeso no Maranhão.
const DEFESOS_QUE_PAGAM = [
  {
    especie: "Camarão rosa, branco e sete-barbas (MA) — Portaria Interministerial 75/2017",
    periodo: "1º jan a 31 mai",
  },
  {
    especie: "Rios do MA (Mearim, Pindaré, Itapecuru e outros) — Portaria IBAMA 85/2003",
    periodo: "1º dez a 30 mar",
  },
  { especie: "Bacia do Parnaíba — IN MMA 40/2005", periodo: "15 nov a 16 mar" },
  { especie: "Bacia Tocantins e Gurupi — IN 13/2011", periodo: "1º nov a 28 fev" },
];
// Respeitar é obrigatório, mas não geram o pagamento do Seguro-Defeso.
const OUTROS_DEFESOS = [
  { especie: "Lagosta — Portaria SAP/MAPA 221/2021", periodo: "1º nov a 30 abr" },
  { especie: "Caranguejo-uçá (andada)", periodo: "Portaria anual" },
];
const PLANILHA_DEFESOS_URL =
  "https://www.gov.br/mpa/pt-br/assuntos/pesca-artesanal/periodo-de-defeso-1/periodos_de_defesos_versao01.pdf/@@display-file/file";

interface DefesoRgpGuideProps {
  onFilterCongresso: () => void;
  onFilterSeguroDefeso: () => void;
}

export function DefesoRgpGuide({ onFilterCongresso, onFilterSeguroDefeso }: DefesoRgpGuideProps) {
  const [draft, setDraft] = useState("");
  const [term, setTerm] = useState("");
  const leis = useQuery(leisPescaQueryOptions(term));
  const artigos = leis.data?.articles ?? [];
  const carregando = leis.isPending;
  const falhou = leis.isError || leis.data?.unavailable;
  const nada = Boolean(term) && !carregando && !falhou && artigos.length === 0;

  const buscar = (valor: string) => {
    setDraft(valor);
    setTerm(valor.trim());
  };

  return (
    <section
      aria-label="Central do Pescador: Seguro-Defeso, RGP e Leis"
      className="my-10 rounded-2xl border border-border bg-secondary/45 p-5 sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Central do Pescador: Seguro-Defeso, RGP e Leis
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Leis da pesca na Câmara, no Senado e no Governo — atualizadas sozinhas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onFilterSeguroDefeso}
            className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Notícias Seguro-Defeso
          </button>
          <button
            type="button"
            onClick={onFilterCongresso}
            className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
          >
            Notícias Câmara e Senado
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          buscar(draft);
        }}
        className="mt-5 flex gap-2"
        role="search"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={120}
            placeholder="Buscar leis da pesca: seguro-defeso, aposentadoria, RGP, PL 1234…"
            aria-label="Buscar leis da pesca"
            className="w-full rounded-full border border-input bg-card py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          type="submit"
          disabled={!draft.trim()}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Search className="h-4 w-4" /> Buscar
        </button>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold text-foreground">
          <Landmark className="h-4 w-4 text-primary" />
          {term ? `Leis encontradas para “${term}”` : "Leis da pesca — as 3 mais recentes"}
        </h3>
        {term ? (
          <button
            type="button"
            onClick={() => buscar("")}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Voltar às mais recentes
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">
            Fontes oficiais • atualiza a cada 5 min
          </span>
        )}
      </div>

      <div aria-live="polite" aria-busy={carregando}>
        {carregando ? (
          <p role="status" className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Buscando leis…
          </p>
        ) : falhou ? (
          <p role="alert" className="py-5 text-sm text-muted-foreground">
            A busca está indisponível agora. Use os links da Câmara e do Senado abaixo ou tente de
            novo em alguns minutos.
          </p>
        ) : nada ? (
          <div role="status" className="mt-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-5">
            <p className="text-lg font-bold text-amber-950">
              Nenhuma lei da pesca encontrada para “{term}”.
            </p>
            <p className="mt-1 text-sm text-amber-900">Melhore o termo para buscar melhor:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
              {DICAS_LEIS.map((dica) => (
                <li key={dica}>{dica}</li>
              ))}
            </ul>
            {sugestoesDeBusca(term).length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold text-amber-950">Tente:</span>
                {sugestoesDeBusca(term).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => buscar(sug)}
                    className="rounded-full border border-amber-500 bg-white px-3 py-1 font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : artigos.length === 0 ? (
          <p className="py-5 text-sm text-muted-foreground">
            Nenhuma notícia de lei da pesca nos sites oficiais neste momento. Veja direto na Câmara
            e no Senado abaixo.
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {artigos.map((a) => (
              <a
                key={a.id}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
                      {new Intl.DateTimeFormat("pt-BR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        timeZone: "America/Sao_Paulo",
                      }).format(new Date(a.publishedAt))}
                    </span>
                    <span>{formatPublishedDate(a.publishedAt)}</span>
                  </div>
                  <p className="mt-2 text-xs font-medium text-muted-foreground">
                    {a.source} • Fonte oficial
                  </p>
                  <h4 className="mt-1 text-base font-semibold leading-snug text-card-foreground group-hover:text-primary">
                    {a.title}
                  </h4>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Ler <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a
          href={camaraBuscaUrl(term)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
        >
          Todos os projetos na Câmara{term ? ` sobre “${term}”` : ""}{" "}
          <ArrowUpRight className="h-4 w-4" />
        </a>
        <a
          href={senadoBuscaUrl(term)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
        >
          Todos os projetos no Senado{term ? ` sobre “${term}”` : ""}{" "}
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      <div className="mt-6 grid items-start gap-3 border-t border-border pt-5 lg:grid-cols-2">
        <details className="group rounded-xl border border-border bg-card p-4 open:pb-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold text-card-foreground">
            Períodos e normas do Seguro-Defeso
            <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-2 flex flex-col">
            <div>
              <h3 className="mt-3 text-sm font-bold text-card-foreground">
                Defesos que pagam o Seguro-Defeso no Maranhão
              </h3>
              <ListaDefesos itens={DEFESOS_QUE_PAGAM} />
              <h3 className="mt-5 text-sm font-bold text-card-foreground">
                Outros defesos (não pagam o Seguro-Defeso)
              </h3>
              <ListaDefesos itens={OUTROS_DEFESOS} />
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium leading-relaxed text-amber-900">
                Respeitar esses defesos continua obrigatório, mas eles não geram o pagamento do
                Seguro-Defeso.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Normas básicas: RGP há pelo menos 1 ano, REAP em dia (em 2026, o de 2025), CadÚnico,
                biometria e conta Gov.br. Prazo do pedido: de 30 dias antes até 90 dias depois do
                início do defeso (Codefat, out/2026).
              </p>
              <a
                href={PLANILHA_DEFESOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Ver todas as datas na planilha oficial do MPA
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to="/guia/seguro-defeso-maranhao"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Ler guia completo do Seguro-Defeso no MA
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/guia/seguro-defeso-brasil"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Guia nacional do Seguro-Defeso (Brasil)
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </details>
        <details className="group rounded-xl border border-border bg-card p-4 open:pb-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold text-card-foreground">
            Como dar entrada e Carteira RGP
            <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-2 flex flex-col">
            <div>
              <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-muted-foreground">
                <li>Confira se seu RGP está ativo e com o REAP em dia no PesqBrasil.</li>
                <li>Tenha CadÚnico atualizado, biometria cadastrada e conta Gov.br.</li>
                <li>
                  Desde nov/2025, peça pela Carteira de Trabalho Digital ou Portal Emprega Brasil
                  (MTE) — ou com apoio da sua colônia, sindicato ou associação.
                </li>
                <li>Carteira suspensa? Solicite revisão e reativação direto no portal do MPA.</li>
              </ol>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              <a
                href="https://www.gov.br/pt-br/servicos/solicitar-seguro-defeso-pescador-artesanal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Dar entrada pelo MTE (Gov.br)
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="https://empregabrasil.mte.gov.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Entrevista do Defeso: veja se foi convocado
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                to="/guia/rgp-suspenso-reativacao"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Guia: RGP suspenso e reativação
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}

function ListaDefesos({ itens }: { itens: { especie: string; periodo: string }[] }) {
  return (
    <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
      {itens.map((item) => (
        <li
          key={item.especie}
          className="flex items-baseline justify-between gap-2 border-b border-border/60 pb-1.5 last:border-0"
        >
          <span className="font-medium text-card-foreground">{item.especie}</span>
          <span className="shrink-0 text-xs font-semibold text-primary">{item.periodo}</span>
        </li>
      ))}
    </ul>
  );
}
