import { FileCheck2, HeartPulse, Baby, Landmark, IdCard, Scale, MessageCircle } from "lucide-react";
import { WHATSAPP_DISPLAY } from "@/components/AquaCadastroPromo";

const NUMERO = "5598996094477";
const zap = (assunto: string) =>
  `https://wa.me/${NUMERO}?text=${encodeURIComponent(`Olá! Vi no Radar da Pesca e preciso de ajuda com ${assunto}.`)}`;

const SERVICOS = [
  { icone: FileCheck2, nome: "Seguro-Defeso", assunto: "o Seguro-Defeso" },
  { icone: Scale, nome: "Recurso do Seguro-Defeso", assunto: "um recurso do Seguro-Defeso" },
  { icone: Landmark, nome: "Aposentadoria", assunto: "aposentadoria de pescador" },
  { icone: HeartPulse, nome: "Auxílio-doença", assunto: "auxílio-doença" },
  { icone: Baby, nome: "Salário-maternidade", assunto: "salário-maternidade" },
  { icone: IdCard, nome: "RGP / Carteira de pescador", assunto: "o RGP (carteira de pescador)" },
];

/** Chamada para os serviços de assessoria ao pescador (vai para o WhatsApp). */
export function AjudaPescador() {
  return (
    <section
      aria-label="Ajuda para o pescador"
      className="mb-10 overflow-hidden rounded-2xl border border-primary/30 bg-card"
    >
      <div className="bg-primary px-5 py-4 text-primary-foreground sm:px-6">
        <h2 className="text-xl font-bold">Precisa de ajuda com seus direitos de pescador?</h2>
        <p className="mt-1 text-sm text-primary-foreground/85">
          Atendimento para dar entrada, acompanhar e resolver pendências. Toque no assunto e fale com a gente no WhatsApp.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-6 lg:grid-cols-6">
        {SERVICOS.map(({ icone: Icone, nome, assunto }) => (
          <a
            key={nome}
            href={zap(assunto)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-background p-3 text-center transition-colors hover:border-primary hover:bg-accent"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icone className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold leading-tight text-foreground">{nome}</span>
          </a>
        ))}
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
    </section>
  );
}
