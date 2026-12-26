import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { dataHora, normalizarBusca } from "@/lib/arquivo";
import type { PainelArquivo } from "@/lib/arquivo.server";

export const Route = createFileRoute("/admin-arquivo")({
  head: () => ({
    meta: [
      { title: "Arquivo de notícias — Radar da Pesca" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PainelArquivoPage,
});

const CHAVE_SENHA = "radar-admin-senha";
const SELO: Record<string, string> = {
  oficial: "Fonte oficial",
  nao_confirmada: "Fonte não confirmada",
  em_conferencia: "Em conferência",
  comum: "Imprensa",
};

const tamanho = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;

function PainelArquivoPage() {
  const [senha, setSenha] = useState("");
  const [dados, setDados] = useState<PainelArquivo | null>(null);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");

  async function carregar() {
    setErro("");
    try {
      const r = await fetch("/api/arquivo", { headers: { "x-senha": senha }, cache: "no-store" });
      const corpo = (await r.json()) as PainelArquivo & { erro?: string };
      if (!r.ok) return setErro(corpo.erro ?? "Não foi possível abrir.");
      try {
        sessionStorage.setItem(CHAVE_SENHA, senha);
      } catch {
        /* ok */
      }
      setDados(corpo);
    } catch {
      setErro("Sem conexão com o site. Tente de novo.");
    }
  }

  async function mudar(id: string, acao: string) {
    setErro("");
    try {
      const r = await fetch("/api/arquivo", {
        method: "POST",
        headers: { "x-senha": senha, "content-type": "application/json" },
        body: JSON.stringify({ id, acao }),
      });
      if (!r.ok) return setErro(((await r.json()) as { erro?: string }).erro ?? "Erro.");
      await carregar();
    } catch {
      setErro("Sem conexão com o site. Tente de novo.");
    }
  }

  if (!dados) {
    return (
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold">Arquivo de notícias</h1>
        <form
          className="mt-4 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void carregar();
          }}
        >
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha do painel"
            aria-label="Senha do painel"
            className="rounded-xl border border-input px-3 py-2.5"
          />
          <button className="rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground">
            Entrar
          </button>
          {erro && <p className="font-semibold text-destructive">{erro}</p>}
        </form>
        <Link to="/admin" className="mt-6 inline-block text-sm text-primary underline">
          Painel de propagandas
        </Link>
      </main>
    );
  }

  const palavras = normalizarBusca(busca).split(" ").filter(Boolean);
  const espera = (i: PainelArquivo["itens"][number]) => (i.motivo && !i.oculta ? 1 : 0);
  const itens = dados.itens
    .filter((i) => palavras.every((p) => normalizarBusca(`${i.titulo} ${i.fonte}`).includes(p)))
    .sort((a, b) => espera(b) - espera(a));
  const numeros: [string, string][] = [
    ["Guardadas", dados.total.toLocaleString("pt-BR")],
    ["Oficiais", dados.oficiais.toLocaleString("pt-BR")],
    ["Não confirmadas", dados.naoConfirmadas.toLocaleString("pt-BR")],
    ["Esperando conferência", dados.seguradas.toLocaleString("pt-BR")],
    ["Ocultas", dados.ocultas.toLocaleString("pt-BR")],
    ["Espaço usado", tamanho(dados.bytes)],
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Arquivo de notícias</h1>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6">
        {numeros.map(([nome, valor]) => (
          <div key={nome} className="rounded-xl border border-border bg-card p-3">
            <dt className="text-xs text-muted-foreground">{nome}</dt>
            <dd className="text-xl font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">
        “Ocultar” tira a notícia do site inteiro, e você pode mostrar de novo quando quiser.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        As que estão <strong>esperando conferência</strong> vêm primeiro e não aparecem no site.
        Abra o link, confira na fonte oficial e só então toque em “Conferi, pode publicar”.
      </p>
      <input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Procurar por título ou fonte"
        aria-label="Procurar por título ou fonte"
        className="mt-3 w-full rounded-xl border border-input px-3 py-2.5 sm:w-96"
      />
      {erro && <p className="mt-3 font-semibold text-destructive">{erro}</p>}
      <ul className="mt-4 grid gap-2">
        {itens.slice(0, 100).map((i) => (
          <li key={i.id} className="rounded-xl border border-border bg-card p-3 text-sm">
            <a
              href={i.link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline"
            >
              {i.titulo}
            </a>
            <p className="mt-1 text-muted-foreground">
              {i.fonte} • {SELO[i.selo]} • guardada em {dataHora(i.guardadaEm)}
              {i.oculta && " • OCULTA"}
            </p>
            {i.motivo && (
              <p className="mt-2 rounded-lg bg-sunset/15 p-2 font-semibold">
                Esperando conferência: {i.motivo}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              {(i.motivo || i.liberada) && (
                <button
                  type="button"
                  onClick={() => void mudar(i.id, i.liberada ? "segurar" : "liberar")}
                  className="rounded-full bg-primary px-3 py-1.5 font-semibold text-primary-foreground"
                >
                  {i.liberada ? "Segurar de novo" : "Conferi, pode publicar"}
                </button>
              )}
              <button
                type="button"
                onClick={() => void mudar(i.id, i.oculta ? "mostrar" : "ocultar")}
                className="rounded-full border border-border px-3 py-1.5 font-semibold"
              >
                {i.oculta ? "Mostrar de novo" : "Ocultar do site"}
              </button>
              <button
                type="button"
                onClick={() => void mudar(i.id, i.marcada ? "desmarcar" : "marcar")}
                className="rounded-full border border-border px-3 py-1.5 font-semibold"
              >
                {i.marcada ? "Tirar marca de não confirmada" : "Marcar como não confirmada"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {itens.length > 100 && (
        <p className="mt-3 text-sm text-muted-foreground">
          Mostrando as 100 mais novas de {itens.length}. Use a busca para achar outras.
        </p>
      )}
    </main>
  );
}
