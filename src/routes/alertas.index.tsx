import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, CheckCircle2 } from "lucide-react";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { MUNICIPIOS_MA } from "@/lib/acompanhamento";
import { ESTADOS } from "@/lib/defesos";
import { lerFavorito } from "@/lib/minha-cidade";
import { TEXTO_AUTORIZACAO, type CanalAlerta } from "@/lib/pedidos";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const URL = `${SITE_URL}/alertas`;
const TITULO = `Receber aviso de prazo e entrevista do Seguro-Defeso — ${SITE_NAME}`;
const DESC =
  "Escolha sua cidade e receba aviso do prazo do Seguro-Defeso e da entrevista, por WhatsApp ou e-mail. Só com sua autorização e cancelamento com 1 toque.";

export const Route = createFileRoute("/alertas/")({
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: AlertasPage,
});

function AlertasPage() {
  const [estado, setEstado] = useState("MA");
  const [cidade, setCidade] = useState("");
  const [canal, setCanal] = useState<CanalAlerta>("whatsapp");
  const [contato, setContato] = useState("");
  const [nome, setNome] = useState("");
  const [assuntos, setAssuntos] = useState<string[]>(["prazo", "entrevista"]);
  const [autorizo, setAutorizo] = useState(false);
  const [site, setSite] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    const f = lerFavorito();
    if (f) {
      setEstado(f.estado);
      setCidade(f.cidade);
    }
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const r = await fetch("/api/alerta", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ estado, cidade, canal, contato, nome, assuntos, autorizo, site }),
      });
      const corpo = (await r.json()) as { erro?: string; token?: string };
      if (!r.ok) setErro(corpo.erro ?? "Não deu certo. Tente de novo.");
      else {
        setToken(corpo.token ?? "");
        try {
          localStorage.setItem("radar-alerta-token", corpo.token ?? "");
        } catch {
          /* sem armazenamento */
        }
      }
    } catch {
      setErro("Sem conexão. Confira a internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  if (token) {
    const link = `${SITE_URL}/alertas/cancelar?t=${token}`;
    return (
      <PaginaSimples titulo={TITULO} url={URL}>
        <div className="rounded-2xl border-2 border-primary bg-card p-6">
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <CheckCircle2 className="h-7 w-7 text-primary" /> Pronto! Pedido de aviso registrado
          </h1>
          <p className="mt-3">
            Você vai receber avisos de {cidade} ({estado}) por{" "}
            {canal === "whatsapp" ? "WhatsApp" : "e-mail"}. Todo aviso vem com o link para cancelar.
          </p>
          <p className="mt-3 text-sm">Para cancelar quando quiser, guarde este link (1 toque):</p>
          <a href={link} className="mt-1 block break-all font-semibold text-primary underline">
            {link}
          </a>
        </div>
      </PaginaSimples>
    );
  }

  return (
    <PaginaSimples titulo={TITULO} url={URL}>
      <h1 className="flex items-center gap-2 text-3xl font-bold">
        <BellRing className="h-7 w-7 text-primary" /> Receber avisos da minha cidade
      </h1>
      <p className="mt-2 text-muted-foreground">
        Aviso do prazo do Seguro-Defeso e da entrevista, só quando houver publicação oficial.
        Ninguém recebe nada sem pedir aqui. Nunca pedimos senha do gov.br.
      </p>

      <form
        onSubmit={enviar}
        className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Estado
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
            >
              {ESTADOS.map((e) => (
                <option key={e.sigla} value={e.sigla}>
                  {e.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Cidade
            <input
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              list={estado === "MA" ? "alerta-ma" : undefined}
              required
              className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
            />
            {estado === "MA" && (
              <datalist id="alerta-ma">
                {MUNICIPIOS_MA.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            )}
          </label>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">Quero aviso de</legend>
          <div className="mt-1 flex flex-wrap gap-4 text-base">
            {[
              { valor: "prazo", rotulo: "Prazo do Seguro-Defeso" },
              { valor: "entrevista", rotulo: "Entrevista na minha cidade" },
            ].map(({ valor, rotulo }) => (
              <label key={valor} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-5 w-5"
                  checked={assuntos.includes(valor)}
                  onChange={(e) =>
                    setAssuntos((a) =>
                      e.target.checked ? [...a, valor] : a.filter((x) => x !== valor),
                    )
                  }
                />
                {rotulo}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold">Receber por</legend>
          <div className="mt-1 flex gap-4 text-base">
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="canal"
                className="h-5 w-5"
                checked={canal === "whatsapp"}
                onChange={() => setCanal("whatsapp")}
              />{" "}
              WhatsApp
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="canal"
                className="h-5 w-5"
                checked={canal === "email"}
                onChange={() => setCanal("email")}
              />{" "}
              E-mail
            </label>
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            {canal === "whatsapp" ? "WhatsApp com DDD" : "E-mail"}
            <input
              value={contato}
              onChange={(e) => setContato(e.target.value)}
              inputMode={canal === "whatsapp" ? "tel" : "email"}
              placeholder={canal === "whatsapp" ? "(98) 99999-9999" : "seunome@email.com"}
              required
              className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
            />
          </label>
          <label className="text-sm font-semibold">
            Nome (opcional)
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
            />
          </label>
        </div>

        {/* campo-isca para robôs: fica escondido */}
        <input
          value={site}
          onChange={(e) => setSite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <label className="flex items-start gap-3 rounded-xl bg-accent p-3 text-sm text-accent-foreground">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0"
            checked={autorizo}
            onChange={(e) => setAutorizo(e.target.checked)}
            required
          />
          {TEXTO_AUTORIZACAO}
        </label>

        {erro && <p className="font-semibold text-destructive">{erro}</p>}

        <button
          type="submit"
          disabled={enviando || !autorizo}
          className="rounded-xl bg-primary px-5 py-3 text-base font-bold text-primary-foreground disabled:opacity-50"
        >
          {enviando ? "Enviando..." : "Quero receber os avisos"}
        </button>
        <p className="text-xs text-muted-foreground">
          Guardamos só o nome (se você informar), a cidade, o contato e a data da autorização, para
          mandar os avisos. Ao cancelar, o contato é apagado.{" "}
          <Link to="/alertas/cancelar" search={{}} className="underline">
            Cancelar avisos
          </Link>
        </p>
      </form>
    </PaginaSimples>
  );
}
