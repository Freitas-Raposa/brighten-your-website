import { Link } from "@tanstack/react-router";
import { Megaphone, MessageCircle } from "lucide-react";
import { ADVERTISE_WHATSAPP_URL, WHATSAPP_DISPLAY } from "@/components/AquaCadastroPromo";

/** Chamada para empresas anunciarem no site (fala direto no WhatsApp). */
export function AnuncieAqui() {
  return (
    <section
      aria-label="Anuncie no Radar da Pesca"
      className="mb-10 flex flex-col items-start gap-4 rounded-2xl border-2 border-dashed border-sunset/70 bg-sunset/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sunset text-sunset-foreground">
          <Megaphone className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-foreground">Sua empresa aqui!</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Anuncie no Radar da Pesca e seja visto por pescadores, colônias, sindicatos e
            associações de todo o Brasil.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <Link
          to="/anuncie"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-sunset px-5 py-3 text-sm font-bold text-sunset-foreground shadow"
        >
          <Megaphone className="h-5 w-5" /> Ver formatos e pedir orçamento
        </Link>
        <a
          href={ADVERTISE_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-sm font-bold text-whatsapp-foreground shadow transition-transform hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="whitespace-nowrap">WhatsApp {WHATSAPP_DISPLAY}</span>
        </a>
      </div>
    </section>
  );
}
