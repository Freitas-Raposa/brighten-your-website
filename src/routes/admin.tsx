import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ImagePlus, LogOut, Trash2, Upload } from "lucide-react";

import {
  ACCEPT_ATTR,
  LIMITES,
  formatarMB,
  urlDaMidia,
  validarEnvio,
  type Propaganda,
} from "@/lib/propaganda";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel de propagandas — Radar da Pesca" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PainelPropagandas,
});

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

async function buscarLista(): Promise<Propaganda[]> {
  const r = await fetch("/api/propaganda", { cache: "no-store" });
  const dados = (await r.json()) as { itens?: Propaganda[] };
  return dados.itens ?? [];
}

/** Envia com barra de progresso (vídeo pode demorar no celular). */
function enviarComProgresso(
  form: FormData,
  senha: string,
  aoProgredir: (pct: number) => void,
): Promise<{ status: number; corpo: { erro?: string } }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/propaganda");
    xhr.setRequestHeader("x-senha", senha);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) aoProgredir(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let corpo: { erro?: string } = {};
      try {
        corpo = JSON.parse(xhr.responseText) as { erro?: string };
      } catch {
        corpo = xhr.status === 413 ? { erro: "Arquivo grande demais para o servidor." } : {};
      }
      resolve({ status: xhr.status, corpo });
    };
    xhr.onerror = () => resolve({ status: 0, corpo: { erro: "Sem conexão. Confira a internet e tente de novo." } });
    xhr.send(form);
  });
}

function PainelPropagandas() {
  const [senha, setSenha] = useState("");
  const [entrou, setEntrou] = useState(false);
  const [itens, setItens] = useState<Propaganda[]>([]);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [link, setLink] = useState("");
  const [progresso, setProgresso] = useState<number | null>(null);
  const campoArquivo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const guardada = lerSenhaGuardada();
    if (guardada) {
      setSenha(guardada);
      setEntrou(true);
    }
    buscarLista().then(setItens).catch(() => setItens([]));
  }, []);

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

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arquivo) {
      setMensagem({ tipo: "erro", texto: "Escolha uma imagem ou um vídeo." });
      return;
    }
    const problema = validarEnvio(arquivo.name, arquivo.size, itens);
    if (problema) {
      setMensagem({ tipo: "erro", texto: problema });
      return;
    }
    const form = new FormData();
    form.append("arquivo", arquivo);
    form.append("titulo", titulo);
    form.append("link", link);
    setMensagem(null);
    setProgresso(0);
    const { status, corpo } = await enviarComProgresso(form, senha, setProgresso);
    setProgresso(null);
    if (status === 201) {
      setMensagem({ tipo: "ok", texto: "Pronto! A propaganda já aparece na página inicial." });
      setArquivo(null);
      setTitulo("");
      setLink("");
      if (campoArquivo.current) campoArquivo.current.value = "";
      setItens(await buscarLista());
    } else {
      if (status === 401) sair();
      setMensagem({ tipo: "erro", texto: corpo.erro ?? `Não deu certo (erro ${status}).` });
    }
  };

  const apagar = async (item: Propaganda) => {
    if (!window.confirm(`Apagar "${item.titulo || (item.tipo === "video" ? "vídeo" : "imagem")}" do site?`)) return;
    const r = await fetch(`/api/propaganda?id=${encodeURIComponent(item.id)}`, {
      method: "DELETE",
      headers: { "x-senha": senha },
    });
    const corpo = (await r.json().catch(() => ({}))) as { erro?: string };
    if (r.ok) {
      setMensagem({ tipo: "ok", texto: "Apagado." });
      setItens(await buscarLista());
    } else {
      if (r.status === 401) sair();
      setMensagem({ tipo: "erro", texto: corpo.erro ?? "Não foi possível apagar." });
    }
  };

  const qtdVideos = itens.filter((p) => p.tipo === "video").length;
  const qtdImagens = itens.filter((p) => p.tipo === "imagem").length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="font-display text-lg font-bold text-primary">
            Radar da Pesca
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

        <Link
          to="/admin-explicacoes"
          className="mt-6 flex items-center justify-between gap-3 rounded-2xl border-2 border-sunset/60 bg-card px-5 py-4 text-sm font-semibold hover:bg-accent"
        >
          <span>Explicações do Radar — escrever o que muda, o que não muda e o que fazer em cada notícia</span>
          <span className="shrink-0 text-primary">Abrir →</span>
        </Link>

        <h1 className="mt-6 text-3xl font-bold">Painel de propagandas</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Envie imagens (até {LIMITES.imagem.maxArquivos}, com até {formatarMB(LIMITES.imagem.maxBytes)} cada) e vídeos
          curtos (até {LIMITES.video.maxArquivos}, com até {formatarMB(LIMITES.video.maxBytes)} cada). Eles aparecem
          na página inicial do site.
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
          <form onSubmit={enviar} className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5">
            <div
              role="button"
              tabIndex={0}
              onClick={() => campoArquivo.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") campoArquivo.current?.click();
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) setArquivo(f);
              }}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-8 text-center text-sm hover:border-primary/50"
            >
              <ImagePlus className="h-8 w-8 text-primary" />
              <span className="font-semibold">
                {arquivo ? arquivo.name : "Clique aqui (ou arraste o arquivo) para escolher a imagem ou o vídeo"}
              </span>
              {arquivo && <span className="text-muted-foreground">{formatarMB(arquivo.size)}</span>}
            </div>
            <input
              ref={campoArquivo}
              type="file"
              accept={ACCEPT_ATTR}
              onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
              className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground"
            />

            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={120}
              placeholder="Título (opcional) — ex.: Conheça o AquaCadastro"
              aria-label="Título"
              className="w-full rounded-full border border-input bg-background px-4 py-2.5 text-sm"
            />
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              inputMode="url"
              placeholder="Link ao tocar (opcional) — ex.: aquadastro.online"
              aria-label="Link"
              className="w-full rounded-full border border-input bg-background px-4 py-2.5 text-sm"
            />

            {progresso !== null && (
              <div className="h-2 overflow-hidden rounded-full bg-muted" aria-label={`Enviando ${progresso}%`}>
                <div className="h-full bg-primary transition-all" style={{ width: `${progresso}%` }} />
              </div>
            )}

            <button
              type="submit"
              disabled={progresso !== null}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {progresso !== null ? `Enviando... ${progresso}%` : "Publicar no site"}
            </button>
          </form>
        )}

        <h2 className="mt-10 text-xl font-bold">
          No site agora{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({qtdImagens}/{LIMITES.imagem.maxArquivos} imagens • {qtdVideos}/{LIMITES.video.maxArquivos} vídeos)
          </span>
        </h2>

        {itens.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nenhuma propaganda enviada ainda.</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {itens.map((item) => (
              <li key={item.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                {item.tipo === "video" ? (
                  <video src={urlDaMidia(item)} controls playsInline preload="metadata" className="max-h-72 w-full bg-black object-contain" />
                ) : (
                  <img src={urlDaMidia(item)} alt={item.titulo || "Propaganda"} className="max-h-72 w-full bg-muted object-contain" />
                )}
                <div className="flex items-start justify-between gap-3 p-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold">{item.titulo || (item.tipo === "video" ? "Vídeo" : "Imagem")}</p>
                    {item.link && <p className="truncate text-xs text-muted-foreground">{item.link}</p>}
                  </div>
                  {entrou && (
                    <button
                      type="button"
                      onClick={() => apagar(item)}
                      aria-label="Apagar"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Apagar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
