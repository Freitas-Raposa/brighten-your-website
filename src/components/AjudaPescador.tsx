import { useState, type ReactNode } from "react";
import { FileCheck2, HeartPulse, Baby, Landmark, IdCard, Scale, MessageCircle, ExternalLink, AlertTriangle, Ban } from "lucide-react";
import { WHATSAPP_DISPLAY } from "@/components/AquaCadastroPromo";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AJUDA_DIREITOS, type AjudaDireito } from "@/lib/ajuda-direitos";

const NUMERO = "5598996094477";
const zap = (assunto: string) =>
  `https://wa.me/${NUMERO}?text=${encodeURIComponent(`Olá! Vi no Radar da Pesca e preciso de ajuda com ${assunto}.`)}`;

const ICONES: Record<string, typeof FileCheck2> = {
  defeso: FileCheck2,
  recurso: Scale,
  aposentadoria: Landmark,
  doenca: HeartPulse,
  maternidade: Baby,
  rgp: IdCard,
};

/** Troca **texto** por negrito. */
function Negrito({ texto }: { texto: string }) {
  const partes: ReactNode[] = texto.split("**").map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : p));
  return <>{partes}</>;
}

function Resumo({ item }: { item: AjudaDireito }) {
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-foreground">
      {item.secoes.map((s) => (
        <div key={s.titulo}>
          <h3 className="mb-1 text-base font-bold text-primary">{s.titulo}</h3>
          {s.texto && (
            <p>
              <Negrito texto={s.texto} />
            </p>
          )}
          {s.itens && (
            <ul className="list-disc space-y-1 pl-5">
              {s.itens.map((t) => (
                <li key={t}>
                  <Negrito texto={t} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {item.alertas.map((a) => (
        <div
          key={a.texto}
          className={
            a.tipo === "perigo"
              ? "flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-950"
              : "flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
          }
        >
          {a.tipo === "perigo" ? <Ban className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
          <p>
            <Negrito texto={a.texto} />
          </p>
        </div>
      ))}

      <div className="rounded-lg bg-muted p-3">
        <p className="mb-1 text-sm font-bold">Onde ver no governo:</p>
        {item.links.map((l) => (
          <a
            key={l.url + l.nome}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 py-1 text-sm font-medium text-primary underline-offset-2 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            {l.nome}
          </a>
        ))}
      </div>
    </div>
  );
}

/** Painel de direitos do pescador: cada quadro abre um resumo e leva ao WhatsApp. */
export function AjudaPescador() {
  const [aberto, setAberto] = useState<AjudaDireito | null>(null);

  return (
    <section
      aria-label="Ajuda para o pescador"
      className="mb-10 overflow-hidden rounded-2xl border border-primary/30 bg-card"
    >
      <div className="bg-primary px-5 py-4 text-primary-foreground sm:px-6">
        <h2 className="text-xl font-bold">Precisa de ajuda com seus direitos de pescador?</h2>
        <p className="mt-1 text-sm text-primary-foreground/85">
          Toque no assunto para ler um resumo rápido. Se precisar, fale com a gente no WhatsApp.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-6 lg:grid-cols-6">
        {AJUDA_DIREITOS.map((item) => {
          const Icone = ICONES[item.id] ?? FileCheck2;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setAberto(item)}
              className="group flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-border bg-background p-3 text-center transition-colors hover:border-primary hover:bg-accent"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icone className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold leading-tight text-foreground">{item.nome}</span>
              <span className="text-xs text-muted-foreground">ver resumo</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col items-center gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-between sm:px-6">
        <p className="text-sm text-muted-foreground">Atendemos pescadores de todo o Maranhão.</p>
        <a
          href={zap("meus direitos de pescador")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-bold text-whatsapp-foreground shadow transition-transform hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="whitespace-nowrap">WhatsApp {WHATSAPP_DISPLAY}</span>
        </a>
      </div>

      <Dialog open={aberto !== null} onOpenChange={(v) => !v && setAberto(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl gap-0 overflow-y-auto p-0 [&>button:last-child]:bg-transparent [&>button:last-child]:text-primary-foreground [&>button:last-child]:opacity-90">
          {aberto && (
            <>
              <DialogHeader className="bg-primary px-5 py-4 text-left text-primary-foreground">
                <DialogTitle className="text-xl font-bold">{aberto.nome}</DialogTitle>
                <DialogDescription className="text-primary-foreground/85">
                  Resumo para orientação. Cada caso deve ser olhado com calma.
                </DialogDescription>
              </DialogHeader>
              <div className="px-5 py-4">
                <Resumo item={aberto} />
              </div>
              <div className="sticky bottom-0 flex justify-center border-t border-border bg-card px-5 py-3 sm:justify-end">
                <a
                  href={zap(aberto.assunto)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-bold text-whatsapp-foreground shadow transition-transform hover:scale-105"
                >
                  <MessageCircle className="h-5 w-5" />
                  Falar no WhatsApp sobre isso
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
