import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PaginaSimples } from "@/components/PaginaSimples";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/alertas/cancelar")({
  validateSearch: (s: Record<string, unknown>): { t?: string } =>
    typeof s["t"] === "string" ? { t: s["t"] as string } : {},
  head: () => ({
    meta: [{ title: `Cancelar avisos — ${SITE_NAME}` }, { name: "robots", content: "noindex" }],
  }),
  component: CancelarPage,
});

function CancelarPage() {
  const t = Route.useSearch().t ?? "";
  const [token, setToken] = useState(t);
  const [estado, setEstado] = useState<"" | "ok" | "erro" | "enviando">("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!t) {
      try {
        setToken(localStorage.getItem("radar-alerta-token") ?? "");
      } catch {
        /* sem armazenamento */
      }
    }
  }, [t]);

  async function cancelar() {
    setEstado("enviando");
    try {
      const r = await fetch("/api/alerta", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const corpo = (await r.json()) as { erro?: string };
      if (r.ok) {
        setEstado("ok");
        try {
          localStorage.removeItem("radar-alerta-token");
        } catch {
          /* ok */
        }
      } else {
        setEstado("erro");
        setMsg(corpo.erro ?? "Não deu certo.");
      }
    } catch {
      setEstado("erro");
      setMsg("Sem conexão. Tente de novo.");
    }
  }

  return (
    <PaginaSimples
      titulo="Cancelar avisos"
      url={`${SITE_URL}/alertas/cancelar`}
      compartilhar={false}
    >
      <h1 className="text-3xl font-bold">Cancelar avisos</h1>
      {estado === "ok" ? (
        <p className="mt-4 rounded-2xl bg-accent p-5 text-lg font-semibold text-accent-foreground">
          Pronto. Você não vai mais receber avisos, e seu contato foi apagado.
        </p>
      ) : !token ? (
        <p className="mt-4 text-muted-foreground">
          Abra o link de cancelamento que veio no aviso. Se não tiver o link, mande “CANCELAR” no
          WhatsApp (98) 99609-4477 que cancelamos.
        </p>
      ) : (
        <>
          <p className="mt-3 text-muted-foreground">Um toque e os avisos param na hora.</p>
          <button
            type="button"
            onClick={cancelar}
            disabled={estado === "enviando"}
            className="mt-5 w-full rounded-2xl bg-destructive px-6 py-4 text-lg font-bold text-white disabled:opacity-60 sm:w-auto"
          >
            {estado === "enviando" ? "Cancelando..." : "Cancelar meus avisos"}
          </button>
          {estado === "erro" && <p className="mt-3 font-semibold text-destructive">{msg}</p>}
        </>
      )}
    </PaginaSimples>
  );
}
