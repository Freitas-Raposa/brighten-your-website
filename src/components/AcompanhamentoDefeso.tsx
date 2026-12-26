import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, FileCheck2, Landmark, LoaderCircle, MapPin, RefreshCw, Search } from "lucide-react";
import { acompanhamentoQueryOptions, cidadeQueryOptions } from "@/lib/acompanhamento-query";
import {
  LINKS_OFICIAIS,
  MUNICIPIOS_MA,
  PUBLICACOES_OFICIAIS,
  CICLOS_ENTREVISTA,
  CICLO_ATUAL,
  cicloAtualPublicado,
  cidadesCitadasMA,
  citySlug,
  publicacoesDaCidade,
  type PublicacaoOficial,
  REFERENCIAS,
  REFERENCIAS_CONFERIDAS_EM,
  TOPICS,
  findMunicipioMA,
  type TopicId,
} from "@/lib/acompanhamento";
import { portariaAgeLabel } from "@/lib/portarias";
import { SeloNaoConfirmada } from "@/components/SeloNoticia";

type Article = {
  id: string;
  title: string;
  summary?: string;
  source: string;
  url: string;
  publishedAt: string;
  official?: boolean | undefined;
  naoConfirmada?: true | undefined;
};

function dataPublicacao(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));
}

export function ListaNoticias({ articles }: { articles: Article[] }) {
  return (
    <div className="grid gap-x-6 sm:grid-cols-2">
      {articles.map((article) => (
        <a
          key={article.id}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group min-w-0 border-t border-border py-4"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <time dateTime={article.publishedAt} className="rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary">
              {dataPublicacao(article.publishedAt)}
            </time>
            <span className="text-muted-foreground">{portariaAgeLabel(article.publishedAt)}</span>
            {article.naoConfirmada && <SeloNaoConfirmada />}
            {article.official && (
              <span className="rounded-full border border-primary/40 px-2 py-0.5 font-semibold text-primary">Fonte oficial</span>
            )}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{article.source}</p>
          <h4 className="mt-1 break-words text-base font-semibold leading-snug group-hover:text-primary">{article.title}</h4>
          <CidadesCitadas text={`${article.title} ${article.summary ?? ""}`} />
        </a>
      ))}
    </div>
  );
}

function CidadesCitadas({ text }: { text: string }) {
  const cidades = cidadesCitadasMA(text);
  if (cidades.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">Cidades do MA citadas:</span>
      {cidades.map((c) => (
        <span key={c} className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">{c}</span>
      ))}
    </div>
  );
}

export function CiclosEntrevista({ city }: { city?: string }) {
  const atual = cicloAtualPublicado();
  return (
    <div className="overflow-hidden rounded-xl border-2 border-primary bg-background">
      <div className="bg-primary px-4 py-3 text-primary-foreground">
        <p className="text-lg font-bold">📋 CIDADES COM ENTREVISTA DO SEGURO-DEFESO</p>
        <p className="text-xs opacity-90">Por ano (ciclo), com início e fim — só com publicação oficial</p>
      </div>
      <div className="p-4">
      {atual ? (
        <div className="mt-3 rounded-lg border-2 border-primary bg-primary/5 p-3">
          <p className="text-lg font-bold text-primary">Ciclo {atual.ciclo}</p>
          <p className="text-sm font-semibold">Início: {atual.inicio} · Fim: {atual.fim}</p>
          <p className="mt-1 text-sm text-muted-foreground">{atual.resumo}</p>
          {atual.municipiosMA && (
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              {atual.municipiosMA.map((m) => (
                <span key={m} className={`rounded-full px-2 py-0.5 ${m === city ? "bg-primary font-semibold text-primary-foreground" : "bg-secondary"}`}>{m}</span>
              ))}
            </div>
          )}
          <a href={atual.fonte} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Ver publicação oficial <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      ) : (
        <div className="mt-3 rounded-lg border-2 border-dashed border-primary/50 p-3">
          <p className="text-lg font-bold text-primary">Ciclo {CICLO_ATUAL}</p>
          <p className="text-sm font-semibold text-foreground">
            Ainda não há publicação oficial com as cidades, o início e o fim das entrevistas.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Quando o MTE ou a Fundacentro publicarem, a lista aparece aqui com o ano, a data de início e a de fim.
          </p>
        </div>
      )}
      {CICLOS_ENTREVISTA.filter((c) => c.ciclo !== CICLO_ATUAL).map((c) => (
        <div key={c.ciclo} className="mt-3 border-t border-border pt-3 text-sm">
          <p className="text-base font-bold">Ciclo {c.ciclo} (já encerrado)</p>
          <p className="font-semibold text-foreground">Início: {c.inicio} · Fim: {c.fim}</p>
          <p className="text-muted-foreground">{c.resumo}</p>
          {c.municipiosMA ? (
            <>
              {city && (
                <p className={`mt-2 rounded-md px-3 py-2 text-sm font-semibold ${c.municipiosMA.includes(city) ? "bg-primary/10 text-primary" : "bg-secondary text-foreground"}`}>
                  {c.municipiosMA.includes(city)
                    ? `${city} estava no ciclo ${c.ciclo}.`
                    : `${city} não está na lista do ciclo ${c.ciclo}.`}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                {c.municipiosMA.map((m) => (
                  <span key={m} className={`rounded-full px-2 py-0.5 ${m === city ? "bg-primary font-semibold text-primary-foreground" : "bg-secondary"}`}>{m}</span>
                ))}
              </div>
              {c.municipiosFonte && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {c.municipiosFonte}{" "}
                  {c.municipiosFonteUrl && (
                    <a href={c.municipiosFonteUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                      Ver lista oficial (Fundacentro)
                    </a>
                  )}
                </p>
              )}
            </>
          ) : (
            <p className="text-xs text-muted-foreground">O órgão não publicou a lista dos municípios do Maranhão deste ciclo.</p>
          )}
          <a href={c.fonte} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Balanço oficial do ciclo (MTE) <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      ))}
      </div>
    </div>
  );
}

export function CartaoPublicacao({ pub, destaque }: { pub: PublicacaoOficial; destaque?: string }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border-2 border-amber-400 bg-amber-50">
      <div className="bg-amber-400 px-4 py-3 text-amber-950">
        <p className="text-lg font-bold">👷 SELEÇÃO DE AGENTES DA FUNDACENTRO</p>
        <p className="text-xs font-semibold">Não é lista de entrevista de pescadores</p>
      </div>
      <div className="p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
        <FileCheck2 className="size-3.5" /> Publicação oficial · {pub.orgao} · publicada em {pub.publicadoEm}
      </p>
      <p className="mt-2 rounded-md bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900">⚠ {pub.naoE}</p>
      <p className="mt-2 text-base font-bold text-primary">{pub.referencia}</p>
      <a href={pub.url} target="_blank" rel="noopener noreferrer" className="mt-1 block font-bold text-card-foreground hover:text-primary">
        {pub.ato} <ArrowUpRight className="inline size-4" />
      </a>
      <p className="mt-1 text-sm text-foreground">{pub.tipo}</p>
      <p className="mt-1 text-xs text-muted-foreground">{pub.aviso}</p>
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        className="mt-2 text-xs font-semibold text-primary hover:underline"
      >
        {aberto ? "Esconder" : "Ver"} os {pub.municipios.length} municípios do Maranhão
      </button>
      {aberto && (
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {pub.municipios.map((m) => (
            <span
              key={m}
              className={`rounded-full px-2 py-0.5 ${m === destaque ? "bg-primary font-semibold text-primary-foreground" : "bg-background text-foreground"}`}
            >
              {m}
            </span>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

export function NoticiasCidade({ city }: { city: string }) {
  const query = useQuery(cidadeQueryOptions(city));
  const articles = query.data?.articles ?? [];
  if (query.isPending)
    return (
      <p role="status" className="flex items-center gap-2 py-5 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" /> Buscando notícias de {city}…
      </p>
    );
  if (query.isError || query.data?.unavailable)
    return <p className="py-5 text-sm text-muted-foreground">A busca está indisponível agora. Tente de novo em alguns minutos.</p>;
  if (articles.length === 0)
    return (
      <p className="py-5 text-sm text-muted-foreground">
        Nenhuma notícia do último ano cita entrevista do defeso em {city}. Isso <strong>não</strong> quer dizer que não vai
        ter: confira seu pedido no Emprega Brasil e pergunte na sua colônia, sindicato ou associação.
      </p>
    );
  return <ListaNoticias articles={articles} />;
}

function BuscaCidade() {
  const [draft, setDraft] = useState("");
  const [city, setCity] = useState("");
  const [erro, setErro] = useState("");
  const query = useQuery({ ...cidadeQueryOptions(city), enabled: Boolean(city) });
  const articles = query.data?.articles ?? [];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-xl font-bold text-card-foreground">
        <MapPin className="size-5 text-primary" /> Vai ter entrevista na minha cidade?
      </h3>
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          const found = findMunicipioMA(draft);
          if (!found) {
            setErro("Digite o nome de um município do Maranhão (escolha na lista).");
            return;
          }
          setErro("");
          setDraft(found);
          if (found === city) void query.refetch();
          else setCity(found);
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
          <input
            type="search"
            list="municipios-ma"
            aria-label="Município do Maranhão"
            placeholder="Nome da sua cidade no Maranhão"
            value={draft}
            maxLength={60}
            onChange={(event) => setDraft(event.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <datalist id="municipios-ma">
            {MUNICIPIOS_MA.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <button
          type="submit"
          disabled={!draft.trim() || (Boolean(city) && query.isFetching)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Search className="size-4" /> Ver minha cidade
        </button>
      </form>
      {erro && <p role="alert" className="mt-2 text-sm text-destructive">{erro}</p>}

      <div className="mt-4 rounded-xl bg-secondary/50 p-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong className="text-foreground">Atenção:</strong> o Ministério do Trabalho não publica uma lista oficial com os
          municípios do Maranhão. Depois do pedido, o próprio sistema do MTE confere o endereço do pescador. Se a cidade foi
          escolhida, aparece no pedido (Carteira de Trabalho Digital ou Emprega Brasil) a mensagem{" "}
          <em>“Aguardando fase presencial obrigatória”</em> com o local de atendimento.
        </p>
        <a
          href="https://empregabrasil.mte.gov.br/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
        >
          Consultar meu pedido no Emprega Brasil <ArrowUpRight className="size-4" />
        </a>
      </div>

      {city && (
        <div className="mt-5">
          <Link
            to="/entrevista-seguro-defeso/$cidade"
            params={{ cidade: citySlug(city) }}
            className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Abrir a página de {city} (para salvar ou compartilhar) <ArrowUpRight className="size-4" />
          </Link>
          <CiclosEntrevista city={city} />
        </div>
      )}

      {city && (
        <div className="mt-5">
          <h4 className="font-semibold">Outras publicações oficiais que citam {city}</h4>
          {publicacoesDaCidade(city).length === 0 ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Nenhuma publicação oficial conferida até agora cita {city}. Quando sair, ela aparece aqui e na aba
              “Entrevistas do Defeso”.
            </p>
          ) : (
            <div className="mt-2 grid gap-3">
              {publicacoesDaCidade(city).map((pub) => (
                <CartaoPublicacao key={pub.url} pub={pub} destaque={city} />
              ))}
            </div>
          )}
        </div>
      )}

      {city && (
        <div className="mt-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-semibold">Notícias sobre entrevista do defeso em {city}</h4>
            <span className="text-xs text-muted-foreground">Atualiza sozinho a cada 5 min</span>
          </div>
          {query.isPending ? (
            <p role="status" className="flex items-center gap-2 py-5 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" /> Buscando notícias de {city}…
            </p>
          ) : query.isError || query.data?.unavailable ? (
            <p role="alert" className="py-5 text-sm text-muted-foreground">
              A busca está indisponível agora. Tente de novo em alguns minutos.
            </p>
          ) : articles.length === 0 ? (
            <p className="py-5 text-sm text-muted-foreground">
              Nenhuma notícia do último ano cita entrevista do defeso em {city}. Isso <strong>não</strong> quer dizer que
              não vai ter: confira seu pedido no Emprega Brasil e pergunte na sua colônia, sindicato ou associação.
            </p>
          ) : (
            <ListaNoticias articles={articles} />
          )}
        </div>
      )}
    </div>
  );
}

function AbaAssunto({ topic }: { topic: TopicId }) {
  const query = useQuery(acompanhamentoQueryOptions(topic));
  const articles = query.data?.articles ?? [];
  const oficiais = articles.filter((a) => a.official);
  const outras = articles.filter((a) => !a.official);
  const referencias = REFERENCIAS[topic] ?? [];

  return (
    <div>
      {referencias.length > 0 && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          {referencias.map((ref) => (
            <a
              key={ref.titulo}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-primary/30 bg-primary/5 p-4"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Landmark className="size-3.5" /> Data oficial
              </p>
              <p className="mt-1 font-bold text-card-foreground group-hover:text-primary">{ref.titulo}</p>
              <p className="mt-1 text-lg font-bold text-primary">{ref.periodo}</p>
              <p className="mt-1 text-xs text-muted-foreground">{ref.ato}</p>
              <p className="mt-1 text-xs text-muted-foreground">{ref.area}</p>
            </a>
          ))}
          <p className="text-xs text-muted-foreground sm:col-span-2">
            Datas conferidas na planilha oficial de defesos do Ministério da Pesca em {REFERENCIAS_CONFERIDAS_EM}. Se sair
            portaria nova, ela aparece nas notícias abaixo.
          </p>
        </div>
      )}

      {topic === "entrevistas" && (
        <div className="mb-5 grid gap-6">
          <CiclosEntrevista />
          {PUBLICACOES_OFICIAIS.map((pub) => (
            <CartaoPublicacao key={pub.url} pub={pub} />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">Notícias mais recentes (órgãos oficiais primeiro)</h4>
        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary disabled:opacity-60"
        >
          <RefreshCw className={`size-3.5 ${query.isFetching ? "animate-spin" : ""}`} /> Atualizar (automático a cada 5 min)
        </button>
      </div>

      {query.isPending ? (
        <p role="status" className="flex items-center gap-2 py-5 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" /> Buscando…
        </p>
      ) : query.isError || query.data?.unavailable ? (
        <p role="alert" className="py-5 text-sm text-muted-foreground">A busca está indisponível agora. Use os links oficiais abaixo.</p>
      ) : articles.length === 0 ? (
        <p className="py-5 text-sm text-muted-foreground">Nenhuma notícia recente sobre este assunto.</p>
      ) : (
        <>
          {oficiais.length > 0 && (
            <>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary">De órgãos oficiais</p>
              <ListaNoticias articles={oficiais} />
            </>
          )}
          {outras.length > 0 && (
            <>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Outros sites de notícia</p>
              <ListaNoticias articles={outras} />
            </>
          )}
        </>
      )}

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4">
        {LINKS_OFICIAIS[topic].map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            {link.label} <ArrowUpRight className="size-4" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function AcompanhamentoDefeso() {
  const [topic, setTopic] = useState<TopicId>("entrevistas");
  const info = TOPICS.find((t) => t.id === topic);

  return (
    <section id="acompanhe-defeso" aria-labelledby="acompanhe-defeso-title" className="mb-10 border-b border-border pb-8">
      <p className="text-sm font-semibold text-primary">Entrevistas · Normas · Piracema · Camarão</p>
      <h2 id="acompanhe-defeso-title" className="mt-2 text-2xl font-bold sm:text-3xl">Acompanhe o Seguro-Defeso</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Informação oficial e notícias atualizadas sozinhas, com a data de cada publicação.{" "}
        <Link to="/entrevista-seguro-defeso" className="font-semibold text-primary hover:underline">
          Página completa das entrevistas por cidade
        </Link>
      </p>

      <div className="mt-5">
        <BuscaCidade />
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Assuntos do Seguro-Defeso">
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={topic === t.id}
            onClick={() => setTopic(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              topic === t.id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {info && <p className="mt-3 text-sm text-muted-foreground">{info.descricao}</p>}
      <div className="mt-4" role="tabpanel">
        <AbaAssunto key={topic} topic={topic} />
      </div>
    </section>
  );
}
