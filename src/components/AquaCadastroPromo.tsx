import { ArrowUpRight, MessageCircle } from "lucide-react";
import fotoPescador from "@/assets/radar-pesca-hero.jpg";

export const AQUACADASTRO_URL = "https://aquadastro.online";
export const WHATSAPP_DISPLAY = "(98) 99609-4477";
export const WHATSAPP_URL =
  "https://wa.me/5598996094477?text=Ol%C3%A1%21%20Vi%20o%20AquaCadastro%20no%20Radar%20da%20Pesca%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.";
export const ADVERTISE_WHATSAPP_URL =
  "https://wa.me/5598996094477?text=Ol%C3%A1%21%20Quero%20anunciar%20minha%20empresa%20no%20Radar%20da%20Pesca.";

export function AquaCadastroBanner() {
  return (
    <section aria-label="Divulgação AquaCadastro" className="border-b border-border bg-promo text-promo-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-promo-accent">
            AquaCadastro • Gestão para Entidades de Pesca
          </p>
          <h2 className="mt-1 text-lg font-bold leading-snug sm:text-xl">
            Automatize cadastros, mensalidades, carteirinhas e RGP da sua colônia, sindicato ou associação.
          </h2>
        </div>

        <a
          href={AQUACADASTRO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-promo-accent px-5 py-2.5 text-sm font-bold text-promo-accent-foreground transition-opacity hover:opacity-90"
        >
          Acessar AquaCadastro
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

export function AquaCadastroCard() {
  return (
    <a
      href={AQUACADASTRO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col overflow-hidden rounded-xl border-2 border-promo-accent/60 bg-promo text-promo-foreground shadow-lg shadow-promo/30 transition-all hover:-translate-y-1 hover:border-promo-accent hover:shadow-xl"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={fotoPescador}
          alt="Pescador lançando a tarrafa no rio ao pôr do sol"
          loading="lazy"
          draggable={false}
          className="h-full w-full scale-[1.4] object-cover transition-transform duration-700 group-hover:scale-[1.55]"
          style={{ objectPosition: "62% 38%", transformOrigin: "62% 22%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-promo via-promo/20 to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-promo-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-promo-accent-foreground shadow">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-promo-accent-foreground/70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-promo-accent-foreground" />
          </span>
          Solução recomendada
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 pt-3">
        <div>
          <h3 className="text-lg font-bold leading-snug">
            AquaCadastro: diga adeus à papelada manual na sua entidade de pesca
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-promo-foreground/85">
            Gerencie sócios, emita carteirinhas, controle mensalidades e mantenha a documentação do RGP sempre em dia.
          </p>
        </div>

        <span className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-promo-accent px-4 py-2.5 text-sm font-bold text-promo-accent-foreground transition-opacity group-hover:opacity-90">
          Conhecer agora — teste grátis
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
        <span className="mt-2 text-center text-xs font-semibold text-promo-accent">aquadastro.online</span>
      </div>
    </a>
  );
}

export function WhatsAppFloatingButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Falar no WhatsApp ${WHATSAPP_DISPLAY}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-sm font-semibold text-whatsapp-foreground shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" />
      <span>WhatsApp</span>
    </a>
  );
}