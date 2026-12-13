import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Play, X, ZoomIn } from "lucide-react";

import { urlDaMidia, type Propaganda } from "@/lib/propaganda";

export const propagandaQueryOptions = {
  queryKey: ["propagandas"],
  queryFn: async (): Promise<Propaganda[]> => {
    const resposta = await fetch("/api/propaganda", { cache: "no-store" });
    if (!resposta.ok) return [];
    const dados = (await resposta.json()) as { itens?: Propaganda[] };
    return dados.itens ?? [];
  },
  staleTime: 5 * 60 * 1000,
} as const;

/** Área de propagandas da página inicial. Some sozinha quando não há nada enviado. */
export function PropagandaSection() {
  const { data } = useQuery(propagandaQueryOptions);
  const [aberta, setAberta] = useState<Propaganda | null>(null);
  const [videoAberto, setVideoAberto] = useState<Propaganda | null>(null);
  const itens = data ?? [];
  if (itens.length === 0) return null;

  const videos = itens.filter((p) => p.tipo === "video");
  const imagens = itens.filter((p) => p.tipo === "imagem");

  return (
    <section aria-label="Propaganda" className="mb-10 border-b border-border pb-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Publicidade</p>

      {(imagens.length > 0 || videos.length > 0) && (
        <div className="mt-5 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <figure key={v.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setVideoAberto(v)}
                onContextMenu={bloquear}
                aria-label={`Assistir: ${v.titulo || "vídeo"}`}
                className="group relative block aspect-video w-full overflow-hidden bg-black"
              >
                <video
                  src={`${urlDaMidia(v)}#t=1`}
                  muted
                  playsInline
                  preload="metadata"
                  tabIndex={-1}
                  className="pointer-events-none h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg transition-transform group-hover:scale-110">
                    <Play className="ml-1 h-8 w-8 fill-current" />
                  </span>
                </span>
                <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
                  Assistir vídeo
                </span>
              </button>
              {(v.titulo || v.link) && <Legenda item={v} />}
            </figure>
          ))}
          {imagens.map((img) => (
            <figure key={img.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setAberta(img)}
                onContextMenu={bloquear}
                aria-label={`Ver maior: ${img.titulo || "propaganda"}`}
                className="group relative block w-full cursor-zoom-in"
              >
                <ImagemProtegida item={img} className="h-auto w-full bg-muted object-contain" />
                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white opacity-90">
                  <ZoomIn className="h-3.5 w-3.5" /> Ver maior
                </span>
              </button>
              {(img.titulo || img.link) && <Legenda item={img} />}
            </figure>
          ))}
        </div>
      )}

      {aberta && <VisualizadorImagem item={aberta} aoFechar={() => setAberta(null)} />}
      {videoAberto && <VisualizadorVideo item={videoAberto} aoFechar={() => setVideoAberto(null)} />}
    </section>
  );
}

function Legenda({ item }: { item: Propaganda }) {
  const conteudo = (
    <>
      <span className="font-semibold text-card-foreground">{item.titulo}</span>
      {item.link && (
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
          Saiba mais
          <ArrowUpRight className="h-4 w-4" />
        </span>
      )}
    </>
  );
  const classe = "flex items-center justify-between gap-3 px-4 py-3 text-sm";
  if (item.link) {
    return (
      <a href={item.link} target="_blank" rel="noopener noreferrer sponsored" className={`${classe} hover:bg-accent`}>
        {conteudo}
      </a>
    );
  }
  return <div className={classe}>{conteudo}</div>;
}

const bloquear = (e: { preventDefault: () => void }) => e.preventDefault();

/** Imagem sem menu de "salvar", sem arrastar e sem segurar o dedo para baixar. */
function ImagemProtegida({ item, className, style }: { item: Propaganda; className: string; style?: React.CSSProperties }) {
  return (
    <span className="relative block select-none" onContextMenu={bloquear} style={{ WebkitTouchCallout: "none" }}>
      <img
        src={urlDaMidia(item)}
        alt={item.titulo || "Propaganda"}
        loading="lazy"
        draggable={false}
        onDragStart={bloquear}
        onContextMenu={bloquear}
        className={`pointer-events-none select-none ${className}`}
        style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", ...style }}
      />
      {/* camada transparente por cima: o clique pega nela, não na imagem */}
      <span aria-hidden className="absolute inset-0" />
    </span>
  );
}

/** Mostra a imagem grande. Dois cliques aumentam (zoom); dois cliques de novo voltam. */
function VisualizadorImagem({ item, aoFechar }: { item: Propaganda; aoFechar: () => void }) {
  const [zoom, setZoom] = useState(false);
  const [origem, setOrigem] = useState("50% 50%");

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = antes;
    };
  }, [aoFechar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.titulo || "Propaganda"}
      onClick={aoFechar}
      onContextMenu={bloquear}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 select-none"
      style={{ touchAction: "manipulation" }}
    >
      <button
        type="button"
        onClick={aoFechar}
        aria-label="Fechar"
        className="absolute right-3 top-3 z-10 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
      >
        <X className="h-6 w-6" />
      </button>
      <div
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigem(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          setZoom((z) => !z);
        }}
        className={`max-h-[92vh] max-w-[96vw] overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
      >
        <ImagemProtegida
          item={item}
          className="max-h-[92vh] max-w-[96vw] object-contain transition-transform duration-200"
          style={{ transform: zoom ? "scale(2)" : "scale(1)", transformOrigin: origem }}
        />
      </div>
      <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-xs text-white/70">
        Dois cliques para aumentar • toque fora para fechar
      </p>
    </div>
  );
}

/** Abre o vídeo grande, por cima da página, já tocando. Fecha no X, no Esc ou tocando fora. */
function VisualizadorVideo({ item, aoFechar }: { item: Propaganda; aoFechar: () => void }) {
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = antes;
    };
  }, [aoFechar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.titulo || "Vídeo"}
      onClick={aoFechar}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3"
    >
      <button
        type="button"
        onClick={aoFechar}
        aria-label="Fechar"
        className="absolute right-3 top-3 z-10 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
      >
        <X className="h-6 w-6" />
      </button>
      <video
        src={urlDaMidia(item)}
        controls
        autoPlay
        playsInline
        controlsList="nodownload"
        onContextMenu={bloquear}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[96vw] rounded-lg bg-black"
      >
        Seu navegador não consegue mostrar este vídeo.
      </video>
    </div>
  );
}
