import { Share2 } from "lucide-react";
import { SITE_URL } from "@/lib/site";

/** Tarefa 25 — monta a mensagem do WhatsApp com título e link prontos. */
export function linkWhatsApp(titulo: string, url: string): string {
  // a marcação de origem (utm) só vai nos links do próprio site, para a medição da Tarefa 22
  const link = url.startsWith(SITE_URL)
    ? `${url}${url.includes("?") ? "&" : "?"}utm_source=whatsapp&utm_medium=social`
    : url;
  return `https://wa.me/?text=${encodeURIComponent(`${titulo}\n${link}`)}`;
}

export function CompartilharWhatsApp({
  titulo,
  url,
  texto = "Compartilhar no WhatsApp",
  pequeno = false,
  className = "",
}: {
  titulo: string;
  url: string;
  texto?: string;
  pequeno?: boolean;
  className?: string;
}) {
  return (
    <a
      href={linkWhatsApp(titulo, url)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Compartilhar no WhatsApp: ${titulo}`}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1.5 rounded-full bg-whatsapp font-semibold text-whatsapp-foreground hover:opacity-90 ${
        pequeno ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"
      } ${className}`}
    >
      <Share2 className={pequeno ? "h-3.5 w-3.5" : "h-4 w-4"} />
      {texto}
    </a>
  );
}
