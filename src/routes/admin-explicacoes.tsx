import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, LogOut, Pencil, Trash2 } from "lucide-react";

import { CATEGORY_LABELS, fishingNewsQueryOptions, formatPublishedDate } from "@/lib/fishing-news";
import {
  CATEGORIAS_QUE_PEDEM_EXPLICACAO,
  LIMITE_TEXTO,
  dataBR,
  validarExplicacao,
  type Explicacao,
  type ExplicacaoEnvio,
} from "@/lib/explicacao";

export const Route = createFileRoute("/admin-explicacoes")({
  head: () => ({
    meta: [
      { title: "Explicações do Radar — Painel" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PainelExplicacoes,
});

/** Mesma senha e mesma chave do painel de propagandas: quem entrou lá já entra aqui. */
const CHAVE_SENHA = "radar-admin-senha";

function lerSenhaGuardada(): string {
  try {
    return sessionStorage.getItem(CHAVE_SENHA) ?? "";
  } catch {
    return "";
  }
}

function guardarSenha(valor: string) {
  try {
    if (valor) sessionStorage.setItem(CHAVE_SENHA, valor);
    else sessionStorage.removeItem(CHAVE_SENHA);
  } catch {
    /* navegador sem armazenamento: só não lembra a senha */
  }
}

async function buscarExplicacoes(): Promise<Explicacao[]> {
  const r = await fetch("/api/explicacao", { cache: "no-store" });
  const dados = (await r.json()) as { itens?: Explicacao[] };
  return dados.itens ?? [];
}

const VAZIO: ExplicacaoEnvio = {
  url: "",
  titulo: "",
  oQueMuda: "",
  oQueNaoMuda: "",
  oQueFazer: "",
  fonte: "",
  dataFonte: "",
  linkFonte: "",
};

const campoCls = "mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm";

function PainelExplicacoes() {
  const [senha, setSenha] = useState("");
  const [entrou, setEntrou] = useState(false);
  const [itens, setItens] = useState<Explicacao[]>([]);
  const [form, setForm] = useState<ExplicacaoEnvio>(VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const noticias = useQuery({ ...fishingNewsQueryOptions, refetchInterval: false });

  useEffect(() => {
    const guardada = lerSenhaGuardada();
    if (guardada) {
      setSenha(guardada);
      setEntrou(true);
    }
    buscarExplicacoes().then(setItens).catch(() => setItens([]));
  }, []);

  const explicadas = useMemo(() => new Set(itens.map((e) => e.url)), [itens]);

  /** Notícias importantes (Seguro-Defeso, entrevistas, portarias, Câmara e Senado) que ainda não têm explicação. */
  const esperando = useMemo(() => {
    const lista = noticias.data?.articles ?? [];
    return lista.filter(
      (a) => CATEGORIAS_QUE_PEDEM_EXPLICACAO.includes(a.category) && !explicadas.has(a.url),
    );
  }, [noticias.data, explicadas]);

  const sair = () => {
    guardarSenha("");
    setSenha("");
    setEntrou(false);
  };

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senha.trim()) return;
    const r = await fetch("/api/propaganda?verificar=1", { headers: { "x-senha": senha }, cache: "no-store" }).catch(
      () => null,
    );
    if (!r) {
      setMensagem({ tipo: "erro", texto: "Sem conexão. Confira a internet e tente de novo." });
      return;
    }
    if (!r.ok) {
      const corpo = (await r.json().catch(() => ({}))) as { erro?: string };
      setMensagem({ tipo: "erro", texto: corpo.erro ?? "Senha errada." });
      return;
    }
    guardarSenha(senha);
    setEntrou(true);
    setMensagem(null);
  };

  const mudar = (campo: keyof ExplicacaoEnvio) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [campo]: e.target.value }));

  const escolherNoticia = (url: string, titulo: string) => {
    const existente = itens.find((x) => x.url === url);
    setForm(existente ? { ...existente } : { ...VAZIO, url, titulo });
    setMensagem(null);
    document.getElementById("formulario")?.scrollIntoView({ behavior: "smooth" });
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    const problema = validarExplicacao(form);
    if (problema) {
      setMensagem({ tipo: "erro", texto: problema });
      return;
    }
    setSalvando(true);
    const r = await fetch("/api/explicacao", {
      method: "POST",
      headers: { "content-type": "application/json", "x-senha": senha },
      body: JSON.stringify(form),
    }).catch(() => null);
    setSalvando(false);
    if (!r) {
      setMensagem({ tipo: "erro", texto: "Sem conexão. Confira a internet e tente de novo." });
      return;
    }
    const corpo = (await r.json().catch(() => ({}))) as { erro?: string };
    if (r.ok) {
      setMensagem({ tipo: "ok", texto: "Pronto! A explicação já aparece na notícia, na página inicial." });
      setForm(VAZIO);
      setItens(await buscarExplicacoes());
    } else {
      if (r.status === 401) sair();
      setMensagem({ tipo: "erro", texto: corpo.erro ?? `Não deu certo (erro ${r.status}).` });
    }
  };

  const apagar = async (item: Explicacao) => {
    if (!window.confirm(`Apagar a explicação de "${item.titulo || item.url}"?`)) return;
    const r = await fetch(`/api/explicacao?id=${encodeURIComponent(item.id)}`, {
      method: "DELETE",
      headers: { "x-senha": senha },
    });
    const corpo = (await r.json().catch(() => ({}))) as { erro?: string };
    if (r.ok) {
      setMensagem({ tipo: "ok", texto: "Apagada." });
      setItens(await buscarExplicacoes());
    } else {
      if (r.status === 401) sair();
      setMensagem({ tipo: "erro", texto: corpo.erro ?? "Não foi possível apagar." });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" /> Painel de propagandas
          </Link>
          {entrou && (
            <button
              type="button"
              onClick={sair}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm"
            >
              <LogOut className="h-4 w-4" /> Sair
            </button>
          )}
        </div>

        <h1 className="mt-6 text-3xl font-bold">Explicações do Radar</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Escreva, com suas palavras, o que muda, o que não muda e o que o pescador deve fazer. Sem fonte oficial não dá
          para publicar.
        </p>

        {mensagem && (
          <p
            role="status"
            className={`mt-5 rounded-xl px-4 py-3 text-sm font-medium ${
              mensagem.tipo === "ok" ? "bg-accent text-accent-foreground" : "bg-destructive/10 text-destructive"
            }`}
          >
            {mensagem.texto}
          </p>
        )}

        {!entrou ? (
          <form onSubmit={entrar} className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row">
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Senha do painel"
              aria-label="Senha do painel"
              autoComplete="current-password"
              className="flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm"
            />
            <button type="submit" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
              Entrar
            </button>
          </form>
        ) : (
          <>
            <section className="mt-6 rounded-2xl border-2 border-sunset/60 bg-card p-5">
              <h2 className="text-xl font-bold">
                Esperando explicação{" "}
                <span className="ml-1 rounded-full bg-sunset px-2.5 py-0.5 text-sm text-sunset-foreground">
                  {noticias.isLoading ? "…" : esperando.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Notícias de Seguro-Defeso, entrevistas, portarias e Câmara/Senado que ainda não têm explicação. Toque em
                "Explicar" na que for importante.
              </p>
              {noticias.isLoading ? (
                <p className="mt-3 text-sm text-muted-foreground">Carregando as notícias…</p>
              ) : noticias.isError ? (
                <p className="mt-3 text-sm text-destructive">
                  Não deu para carregar as notícias.{" "}
                  <button type="button" onClick={() => noticias.refetch()} className="font-semibold underline">
                    Tentar de novo
                  </button>
                </p>
              ) : esperando.length === 0 ? (
                <p className="mt-3 text-sm font-medium">Nenhuma notícia importante esperando. Tudo em dia.</p>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {esperando.map((a) => (
                    <li key={a.id} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">
                          <span className="font-semibold text-primary">{CATEGORY_LABELS[a.category]}</span> • {a.source} •{" "}
                          {formatPublishedDate(a.publishedAt)}
                        </p>
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-start gap-1 text-sm font-semibold hover:underline"
                        >
                          {a.title}
                          <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => escolherNoticia(a.url, a.title)}
                        className="shrink-0 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground"
                      >
                        Explicar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <form id="formulario" onSubmit={salvar} className="mt-6 scroll-mt-4 space-y-4 rounded-2xl border border-border bg-card p-5">
              <h2 className="text-xl font-bold">{form.url ? "Explicar esta notícia" : "Escolha uma notícia acima"}</h2>
              {form.url ? (
                <p className="rounded-xl bg-muted px-4 py-3 text-sm">
                  <strong>{form.titulo || "Notícia"}</strong>
                  <br />
                  <a href={form.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-primary">
                    {form.url}
                  </a>
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Toque em "Explicar" numa notícia da lista para começar.</p>
              )}

              <label className="block text-sm font-semibold">
                O que muda <span className="font-normal text-muted-foreground">— para quem muda e a partir de quando</span>
                <textarea rows={3} maxLength={LIMITE_TEXTO} value={form.oQueMuda} onChange={mudar("oQueMuda")} className={campoCls} />
              </label>
              <label className="block text-sm font-semibold">
                O que não muda <span className="font-normal text-muted-foreground">— o que continua igual</span>
                <textarea rows={3} maxLength={LIMITE_TEXTO} value={form.oQueNaoMuda} onChange={mudar("oQueNaoMuda")} className={campoCls} />
              </label>
              <label className="block text-sm font-semibold">
                O que fazer agora{" "}
                <span className="font-normal text-muted-foreground">— esperar, pedir, recorrer ou juntar documento, com prazo</span>
                <textarea rows={3} maxLength={LIMITE_TEXTO} value={form.oQueFazer} onChange={mudar("oQueFazer")} className={campoCls} />
              </label>
              <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                <label className="block text-sm font-semibold">
                  Fonte oficial <span className="font-normal text-muted-foreground">— órgão e número do documento</span>
                  <input
                    value={form.fonte}
                    onChange={mudar("fonte")}
                    maxLength={LIMITE_TEXTO}
                    placeholder="Ex.: MTE — Resolução CODEFAT nº 1.045/2026"
                    className={campoCls}
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Data do documento
                  <input type="date" value={form.dataFonte} onChange={mudar("dataFonte")} className={campoCls} />
                </label>
              </div>
              <label className="block text-sm font-semibold">
                Link do documento oficial
                <input
                  value={form.linkFonte}
                  onChange={mudar("linkFonte")}
                  inputMode="url"
                  placeholder="https://www.gov.br/..."
                  className={campoCls}
                />
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={salvando || !form.url}
                  className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                >
                  {salvando ? "Publicando..." : "Publicar explicação"}
                </button>
                {form.url && (
                  <button
                    type="button"
                    onClick={() => setForm(VAZIO)}
                    className="rounded-full border border-border px-5 py-3 text-sm font-semibold"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </>
        )}

        <h2 className="mt-10 text-xl font-bold">
          Já explicadas <span className="text-sm font-normal text-muted-foreground">({itens.length})</span>
        </h2>
        {itens.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nenhuma explicação publicada ainda.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {itens.map((item) => (
              <li key={item.id} className="rounded-2xl border border-border bg-card p-4 text-sm">
                <p className="font-semibold">{item.titulo || item.url}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fonte: {item.fonte} ({dataBR(item.dataFonte)}) • conferido em {dataBR(item.conferidoEm)}
                </p>
                {entrou && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => escolherNoticia(item.url, item.titulo)}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => apagar(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Apagar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
