import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Mail, RefreshCw } from "lucide-react";
import type { Alerta, Orcamento } from "@/lib/pedidos";
import { whatsappInternacional } from "@/lib/pedidos";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/admin-pedidos")({
  head: () => ({
    meta: [
      { title: "Avisos e orçamentos — Radar da Pesca" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PainelPedidos,
});

const CHAVE_SENHA = "radar-admin-senha";

/** Mensagem pronta do aviso; o Edberto revisa o texto e envia pelo WhatsApp/e-mail dele (sem custo). */
function textoAviso(a: Alerta): string {
  return `Olá${a.nome ? `, ${a.nome}` : ""}! Aviso do Radar da Pesca para ${a.cidade} (${a.estado}):\n\n[escreva aqui o aviso com a fonte oficial]\n\nPara não receber mais avisos (1 toque): ${SITE_URL}/alertas/cancelar?t=${a.token}`;
}

function PainelPedidos() {
  const [senha, setSenha] = useState(() => {
    try {
      return sessionStorage.getItem(CHAVE_SENHA) ?? "";
    } catch {
      return "";
    }
  });
  const [dados, setDados] = useState<{ alertas: Alerta[]; orcamentos: Orcamento[] } | null>(null);
  const [erro, setErro] = useState("");
  const [filtro, setFiltro] = useState("");

  async function carregar() {
    setErro("");
    const r = await fetch("/api/pedidos", { headers: { "x-senha": senha }, cache: "no-store" });
    const corpo = (await r.json()) as {
      erro?: string;
      alertas?: Alerta[];
      orcamentos?: Orcamento[];
    };
    if (!r.ok) {
      setErro(corpo.erro ?? "Erro.");
      return;
    }
    try {
      sessionStorage.setItem(CHAVE_SENHA, senha);
    } catch {
      /* ok */
    }
    setDados({ alertas: corpo.alertas ?? [], orcamentos: corpo.orcamentos ?? [] });
  }

  if (!dados) {
    return (
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold">Avisos e orçamentos</h1>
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

  const alertas = dados.alertas.filter(
    (a) => !filtro || `${a.cidade} ${a.estado}`.toLowerCase().includes(filtro.toLowerCase()),
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Avisos e orçamentos</h1>
        <button
          type="button"
          onClick={() => void carregar()}
          className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm"
        >
          <RefreshCw className="h-4 w-4" /> Atualizar
        </button>
      </div>

      <section className="mt-6">
        <h2 className="text-xl font-bold">Pessoas que pediram aviso ({dados.alertas.length})</h2>
        <p className="text-sm text-muted-foreground">
          Só mande aviso com fonte oficial. Cada mensagem já leva o link de cancelamento.
        </p>
        <input
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Filtrar por cidade ou estado"
          className="mt-2 w-full rounded-xl border border-input px-3 py-2 sm:w-80"
        />
        <ul className="mt-3 grid gap-2">
          {alertas.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 text-sm"
            >
              <span>
                <strong>
                  {a.cidade} ({a.estado})
                </strong>{" "}
                · {a.nome || "sem nome"} · {a.assuntos.join(" e ")} · autorizou em{" "}
                {new Date(a.autorizadoEm).toLocaleDateString("pt-BR")}
              </span>
              {a.canal === "whatsapp" ? (
                <a
                  href={`https://wa.me/${whatsappInternacional(a.contato)}?text=${encodeURIComponent(textoAviso(a))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-whatsapp px-3 py-1.5 font-semibold text-whatsapp-foreground"
                >
                  <MessageCircle className="h-4 w-4" /> Avisar no WhatsApp
                </a>
              ) : (
                <a
                  href={`mailto:${a.contato}?subject=${encodeURIComponent(`Aviso do Radar da Pesca — ${a.cidade}`)}&body=${encodeURIComponent(textoAviso(a))}`}
                  className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 font-semibold text-primary-foreground"
                >
                  <Mail className="h-4 w-4" /> Avisar por e-mail
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Pedidos de orçamento ({dados.orcamentos.length})</h2>
        <ul className="mt-3 grid gap-2">
          {dados.orcamentos.map((o) => (
            <li key={o.id} className="rounded-xl border border-border bg-card p-3 text-sm">
              <p>
                <strong>{o.empresa}</strong> · {o.nome} ·{" "}
                {new Date(o.criadoEm).toLocaleString("pt-BR")}
              </p>
              <p>Formato: {o.formato}</p>
              {o.mensagem && <p className="text-muted-foreground">“{o.mensagem}”</p>}
              <p className="mt-1 flex flex-wrap gap-3">
                {o.whatsapp && (
                  <a
                    href={`https://wa.me/${whatsappInternacional(o.whatsapp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline"
                  >
                    WhatsApp {o.whatsapp}
                  </a>
                )}
                {o.email && (
                  <a href={`mailto:${o.email}`} className="font-semibold text-primary underline">
                    {o.email}
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
