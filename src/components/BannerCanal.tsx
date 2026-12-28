import { ArrowUpRight, Youtube } from "lucide-react";

const LINK_CANAL = "https://www.youtube.com/@pescandoconhecimento2345";

/** Propaganda do canal no YouTube. Diferente das outras: tocar na imagem abre o canal em nova aba. */
export function BannerCanal() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-card">
      <a href={LINK_CANAL} target="_blank" rel="noopener noreferrer" className="block hover:bg-accent">
        {/* h-auto mantém a proporção: a imagem encolhe inteira, sem cortar o texto */}
        <img
          src="/propaganda/canal-pescando-conhecimento.jpg"
          alt="Canal Pescando Conhecimento no YouTube — Seguro-Defeso, RGP, REAP e direitos do pescador"
          width={1200}
          height={628}
          loading="lazy"
          className="h-auto w-full"
        />
        <span className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
          <span className="font-semibold text-card-foreground">Canal Pescando Conhecimento</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
            <Youtube className="h-4 w-4" aria-hidden /> Assistir
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </span>
      </a>
    </figure>
  );
}
