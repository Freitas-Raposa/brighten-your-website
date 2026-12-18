import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Megaphone, MessageCircle, Users } from "lucide-react";
import { ADVERTISE_WHATSAPP_URL, WHATSAPP_DISPLAY } from "@/components/AquaCadastroPromo";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { FORMATOS_ANUNCIO } from "@/lib/pedidos";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const URL = `${SITE_URL}/anuncie`;
const TITULO = `Anuncie no Radar da Pesca — ${SITE_NAME}`;
const DESC =
  "Anuncie para pescadores, colônias, sindicatos e associações da pesca. Veja quem acessa, os formatos e peça um orçamento.";

/**
 * Tarefa 31. Números de audiência: só os medidos pela Tarefa 22 (Google Analytics).
 * Enquanto não houver medição, fica "a confirmar" — nunca inventar audiência.
 */
const AUDIENCIA: { rotulo: string; valor: string }[] = [
  { rotulo: "Visitas por mês", valor: "a confirmar" },
  { rotulo: "Pessoas diferentes por mês", valor: "a confirmar" },
  { rotulo: "Acessos pelo celular", valor: "a confirmar" },
];
const AUDIENCIA_MEDIDA_EM = ""; // ex.: "novembro/2027 — Google Analytics"

export const Route = createFileRoute("/anuncie")({
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: AnunciePage,
});

function AnunciePage() {
  const [form, setForm] = useState({
    empresa: "",
    nome: "",
    whatsapp: "",
    email: "",
    formato: FORMATOS_ANUNCIO[0],
    mensagem: "",
    site: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const muda = (campo: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const r = await fetch("/api/orcamento", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const corpo = (await r.json()) as { erro?: string };
      if (r.ok) setOk(true);
      else setErro(corpo.erro ?? "Não deu certo. Tente de novo.");
    } catch {
      setErro("Sem conexão. Tente de novo ou chame no WhatsApp.");
    } finally {
      setEnviando(false);
    }
  }

  const campo = "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base";

  return (
    <PaginaSimples titulo={TITULO} url={URL}>
      <h1 className="flex items-center gap-2 text-3xl font-bold sm:text-4xl">
        <Megaphone className="h-8 w-8 text-sunset" /> Anuncie no Radar da Pesca
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Sua marca na frente de quem vive da pesca: pescadores artesanais, colônias, sindicatos,
        associações e cooperativas, com destaque para o Maranhão.
      </p>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Users className="h-5 w-5 text-primary" /> Quem acessa o site
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Pescadores e pescadoras que buscam Seguro-Defeso, RGP, entrevistas e prazos.</li>
          <li>Dirigentes de colônias, sindicatos e associações da pesca.</li>
          <li>Piscicultores, pescadores esportivos e comércio ligado à pesca.</li>
        </ul>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {AUDIENCIA.map((a) => (
            <div key={a.rotulo} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">{a.rotulo}</p>
              <p className="mt-1 text-2xl font-bold">{a.valor}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {AUDIENCIA_MEDIDA_EM
            ? `Números medidos em ${AUDIENCIA_MEDIDA_EM}.`
            : "Os números aparecem aqui assim que a medição do site completar o primeiro mês. Não divulgamos número estimado."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Formatos de anúncio</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="font-bold">Imagem</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Na área de propagandas da página inicial. Abre maior ao tocar e pode levar ao seu site
              ou WhatsApp.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="font-bold">Vídeo curto</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Até 30 segundos, com legenda. No máximo 2 vídeos no site ao mesmo tempo.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="font-bold">Destaque do mês</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Sua marca no topo da área de propagandas durante o mês contratado.
            </p>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Valores: sob orçamento. Não aceitamos anúncio enganoso, de golpe, de “liberação” de
          benefício ou que peça senha do gov.br.
        </p>
      </section>

      <section className="mt-8 rounded-2xl border border-border bg-muted/40 p-5">
        <h2 className="text-xl font-bold">Mídia kit</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[12rem_1fr]">
          <dt className="font-semibold">Site</dt>
          <dd>{SITE_URL}</dd>
          <dt className="font-semibold">Assunto</dt>
          <dd>Notícias oficiais da pesca, Seguro-Defeso, RGP, entrevistas e prazos</dd>
          <dt className="font-semibold">Público</dt>
          <dd>Pesca artesanal e entidades da pesca, com destaque para o Maranhão</dd>
          <dt className="font-semibold">Imagem</dt>
          <dd>JPG, PNG ou WEBP, até 5 MB</dd>
          <dt className="font-semibold">Vídeo</dt>
          <dd>MP4 ou WEBM, até 30 segundos, com legenda</dd>
          <dt className="font-semibold">Contato</dt>
          <dd>WhatsApp {WHATSAPP_DISPLAY}</dd>
        </dl>
        <button
          type="button"
          onClick={() => window.print()}
          className="mt-4 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold"
        >
          Imprimir ou salvar em PDF
        </button>
      </section>

      <section className="mt-8" id="orcamento">
        <h2 className="text-xl font-bold">Pedir orçamento</h2>
        {ok ? (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-accent p-5 text-lg font-semibold text-accent-foreground">
            <CheckCircle2 className="h-6 w-6" /> Pedido recebido! Respondemos pelo contato que você
            deixou.
          </p>
        ) : (
          <form
            onSubmit={enviar}
            className="mt-3 grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
          >
            <label className="text-sm font-semibold">
              Empresa
              <input value={form.empresa} onChange={muda("empresa")} required className={campo} />
            </label>
            <label className="text-sm font-semibold">
              Seu nome
              <input value={form.nome} onChange={muda("nome")} required className={campo} />
            </label>
            <label className="text-sm font-semibold">
              WhatsApp com DDD
              <input
                value={form.whatsapp}
                onChange={muda("whatsapp")}
                inputMode="tel"
                placeholder="(98) 99999-9999"
                className={campo}
              />
            </label>
            <label className="text-sm font-semibold">
              E-mail
              <input
                value={form.email}
                onChange={muda("email")}
                inputMode="email"
                className={campo}
              />
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Formato
              <select value={form.formato} onChange={muda("formato")} className={campo}>
                {FORMATOS_ANUNCIO.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Mensagem (opcional)
              <textarea
                value={form.mensagem}
                onChange={muda("mensagem")}
                rows={3}
                className={campo}
              />
            </label>
            <input
              value={form.site}
              onChange={muda("site")}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            {erro && <p className="font-semibold text-destructive sm:col-span-2">{erro}</p>}
            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
              <button
                type="submit"
                disabled={enviando}
                className="rounded-xl bg-primary px-5 py-3 text-base font-bold text-primary-foreground disabled:opacity-60"
              >
                {enviando ? "Enviando..." : "Pedir orçamento"}
              </button>
              <a
                href={ADVERTISE_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 py-3 text-base font-bold text-whatsapp-foreground"
              >
                <MessageCircle className="h-5 w-5" /> Ou chame no WhatsApp
              </a>
            </div>
          </form>
        )}
      </section>
    </PaginaSimples>
  );
}
