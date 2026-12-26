import { useState } from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, FileText, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeloNaoConfirmada } from "@/components/SeloNoticia";
import { portariasQueryOptions } from "@/lib/portarias-query";
import { buscaPescaQueryOptions } from "@/lib/busca-query";
import { DICAS_BUSCA, buscaGoogleUrl, sugestoesDeBusca } from "@/lib/busca";
import { isRecentPortaria, officialPortariaLinks, portariaAgeLabel, PORTARIA_MAX_AGE_DAYS } from "@/lib/portarias";

function publicationDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}

export function PortariasSearch() {
  const latest = useSuspenseQuery(portariasQueryOptions());
  const [draft, setDraft] = useState("");
  const [term, setTerm] = useState("");
  const [expanded, setExpanded] = useState(false);
  const search = useQuery({ ...portariasQueryOptions(term), enabled: Boolean(term) });
  const active = term ? search : latest;
  const articles = active.data?.articles ?? [];
  const pending = term && search.isPending;
  const failed = active.isError || active.data?.unavailable;
  const geral = useQuery({ ...buscaPescaQueryOptions(term), enabled: Boolean(term) });
  const geralArticles = geral.data?.articles ?? [];
  const geralPending = Boolean(term) && geral.isPending;
  const nadaEncontrado =
    Boolean(term) && !pending && !geralPending && articles.length === 0 && geralArticles.length === 0 && !failed && !geral.isError;
  const buscar = (next: string) => {
    setDraft(next);
    setExpanded(false);
    setTerm(next);
  };

  return (
    <section id="portarias" aria-labelledby="portarias-title" className="mb-10 border-b border-border pb-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><FileText className="size-4" /> Seguro-Defeso · Carteira artesanal · RGP</p>
          <h2 id="portarias-title" className="mt-2 text-2xl font-bold sm:text-3xl">Portarias e busca da pesca</h2>
          <p className="mt-1 text-sm text-muted-foreground">Busque uma portaria ou qualquer assunto da pesca: o site procura na web e traz o link da notícia.</p>
        </div>
        <Button variant="outline" size="icon" aria-label="Atualizar portarias" title="Atualizar portarias" disabled={active.isFetching} onClick={() => active.refetch()}>
          <RefreshCw className={active.isFetching ? "animate-spin" : ""} />
        </Button>
      </div>
      <form className="mt-5 flex flex-col gap-2 sm:flex-row" onSubmit={(event) => {
        event.preventDefault();
        const next = draft.trim();
        if (!next) return;
        setExpanded(false);
        if (next === term) void search.refetch();
        else setTerm(next);
      }}>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
          <input type="search" aria-label="Portaria ou assunto da pesca" placeholder="Portaria, assunto ou palavra sobre a pesca" value={draft} maxLength={120} required onChange={(event) => setDraft(event.target.value)} className="h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <Button type="submit" className="h-10" disabled={Boolean(pending) || !draft.trim()}><Search /> Buscar</Button>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{term ? `Resultados para “${term}”` : `Portarias divulgadas nos últimos ${PORTARIA_MAX_AGE_DAYS / 30} meses`}</h3>
        {term ? <Button variant="ghost" size="sm" onClick={() => { setTerm(""); setDraft(""); setExpanded(false); }}>Voltar às mais recentes</Button> : <span className="text-xs text-muted-foreground">Atualização a cada 5 min</span>}
      </div>
      <div aria-live="polite" aria-busy={Boolean(pending)}>
        {pending ? <p role="status" className="flex items-center gap-2 py-6 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Buscando publicações…</p> : failed ? <p role="alert" className="py-5 text-sm text-muted-foreground">A busca está indisponível agora. Consulte as fontes oficiais abaixo ou tente novamente.</p> : articles.length === 0 ? (term ? (nadaEncontrado ? null : <p className="py-3 text-sm text-muted-foreground">Nenhuma portaria com esse termo. Veja abaixo as notícias da pesca encontradas na web.</p>) : <p className="py-5 text-sm text-muted-foreground">Nenhuma publicação encontrada nesta busca. Consulte também o Diário Oficial e o Ministério da Pesca.</p>) : (
          <div className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, expanded ? 18 : 6).map((article) => (
              <a key={article.id} href={article.url} target="_blank" rel="noopener noreferrer" className="group min-w-0 border-t border-border py-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <time dateTime={article.publishedAt} className={`rounded-full px-2.5 py-1 font-semibold ${isRecentPortaria(article.publishedAt) ? "bg-primary/10 text-primary" : "bg-amber-100 text-amber-900"}`}>
                    Divulgada em {publicationDate(article.publishedAt)}
                  </time>
                  <span className="text-muted-foreground">{portariaAgeLabel(article.publishedAt)}</span>
                  {article.naoConfirmada && <SeloNaoConfirmada />}
                  {article.official && <span className="rounded-full border border-primary/40 px-2 py-0.5 font-semibold text-primary">Fonte oficial</span>}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{article.source}</p>
                <h4 className="mt-1 break-words text-base font-semibold leading-snug group-hover:text-primary">{article.title}</h4>
                {!isRecentPortaria(article.publishedAt) && <p className="mt-2 text-xs font-medium text-amber-800">Publicação antiga: confira no Diário Oficial se ainda está valendo.</p>}
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Abrir publicação <ArrowUpRight className="size-4" /></span>
              </a>
            ))}
          </div>
        )}
        {active.data?.partial && <p className="text-xs text-muted-foreground">Parte das fontes não respondeu; a lista pode estar incompleta.</p>}
      </div>
      {!pending && !failed && articles.length > 6 && <Button variant="outline" size="sm" className="mt-3" onClick={() => setExpanded(!expanded)}>{expanded ? "Mostrar menos" : "Ver mais portarias"}</Button>}
      {term && (
        <div className="mt-6" aria-live="polite">
          {nadaEncontrado ? (
            <div role="status" className="rounded-xl border-2 border-amber-400 bg-amber-50 p-5">
              <p className="text-lg font-bold text-amber-950">Nada encontrado referente à sua busca “{term}”.</p>
              <p className="mt-1 text-sm text-amber-900">Melhore o termo para buscar melhor:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
                {DICAS_BUSCA.map((dica) => <li key={dica}>{dica}</li>)}
              </ul>
              {sugestoesDeBusca(term).length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-amber-950">Tente:</span>
                  {sugestoesDeBusca(term).map((sug) => (
                    <button key={sug} type="button" onClick={() => buscar(sug)} className="rounded-full border border-amber-500 bg-white px-3 py-1 font-semibold text-amber-900 hover:bg-amber-100">
                      {sug}
                    </button>
                  ))}
                </div>
              )}
              <a href={buscaGoogleUrl(term)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                Pesquisar “{term}” no Google <ArrowUpRight className="size-4" />
              </a>
            </div>
          ) : (
            <>
              <h3 className="font-semibold">Notícias da pesca na web para “{term}”</h3>
              {geralPending ? (
                <p role="status" className="flex items-center gap-2 py-5 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Buscando na web…</p>
              ) : geral.isError || geral.data?.unavailable ? (
                <p role="alert" className="py-5 text-sm text-muted-foreground">A busca na web está indisponível agora. Tente de novo em alguns minutos.</p>
              ) : geralArticles.length === 0 ? (
                <p className="py-3 text-sm text-muted-foreground">Nenhuma notícia além das portarias acima.</p>
              ) : (
                <div className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                  {geralArticles.map((article) => (
                    <a key={article.id} href={article.url} target="_blank" rel="noopener noreferrer" className="group min-w-0 border-t border-border py-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <time dateTime={article.publishedAt} className="rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary">
                          {publicationDate(article.publishedAt)}
                        </time>
                        <span className="text-muted-foreground">{portariaAgeLabel(article.publishedAt)}</span>
                        {article.naoConfirmada && <SeloNaoConfirmada />}
                        {article.official && <span className="rounded-full border border-primary/40 px-2 py-0.5 font-semibold text-primary">Fonte oficial</span>}
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">{article.source}</p>
                      <h4 className="mt-1 break-words text-base font-semibold leading-snug group-hover:text-primary">{article.title}</h4>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">Ler a notícia <ArrowUpRight className="size-4" /></span>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-border pt-4">
        {officialPortariaLinks(term).map((link) => <Button key={link.label} asChild variant="link" className="h-auto whitespace-normal p-0 text-left"><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight /></a></Button>)}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Publicações e notícias encontradas no Google Notícias. A divulgação pode ocorrer após a publicação oficial; confirme o texto e a vigência no Diário Oficial.</p>
    </section>
  );
}