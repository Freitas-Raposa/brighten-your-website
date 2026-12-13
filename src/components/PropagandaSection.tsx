import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";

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
  const itens = data ?? [];
  if (itens.length === 0) return null;

  const videos = itens.filter((p) => p.tipo === "video");
  const imagens = itens.filter((p) => p.tipo === "imagem");

  return (
    <section aria-label="Propaganda" className="mb-10 border-b border-border pb-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Publicidade</p>

      {videos.length > 0 && (
        <div className={`mt-4 grid gap-5 ${videos.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {videos.map((v) => (
            <figure key={v.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <video
                src={urlDaMidia(v)}
                controls
                playsInline
                preload="metadata"
                className="mx-auto max-h-[70vh] w-full bg-black object-contain"
              >
                Seu navegador não consegue mostrar este vídeo.
              </video>
              {(v.titulo || v.link) && <Legenda item={v} />}
            </figure>
          ))}
        </div>
      )}

      {imagens.length > 0 && (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {imagens.map((img) => {
            const figura = (
              <>
                <img
                  src={urlDaMidia(img)}
                  alt={img.titulo || "Propaganda"}
                  loading="lazy"
                  className="h-auto w-full bg-muted object-contain"
                />
                {(img.titulo || img.link) && <Legenda item={img} />}
              </>
            );
            return img.link ? (
              <a
                key={img.id}
                href={img.link}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40"
              >
                {figura}
              </a>
            ) : (
              <figure key={img.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                {figura}
              </figure>
            );
          })}
        </div>
      )}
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
  // Na imagem com link o cartão inteiro já é o link; no vídeo, só a legenda.
  if (item.tipo === "video" && item.link) {
    return (
      <a href={item.link} target="_blank" rel="noopener noreferrer sponsored" className={`${classe} hover:bg-accent`}>
        {conteudo}
      </a>
    );
  }
  return <div className={classe}>{conteudo}</div>;
}
