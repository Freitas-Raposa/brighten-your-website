import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CompartilharWhatsApp } from "@/components/CompartilharWhatsApp";
import { WhatsAppFloatingButton } from "@/components/AquaCadastroPromo";

/** Moldura das páginas novas: voltar, compartilhar e conteúdo. */
export function PaginaSimples({
  titulo,
  url,
  children,
  compartilhar = true,
}: {
  titulo: string;
  url: string;
  children: ReactNode;
  compartilhar?: boolean;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Radar da Pesca
          </Link>
          {compartilhar && <CompartilharWhatsApp titulo={titulo} url={url} pequeno />}
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{children}</main>
      <WhatsAppFloatingButton />
    </div>
  );
}

export function metaPagina(titulo: string, descricao: string, url: string, imagem: string) {
  return {
    meta: [
      { title: titulo },
      { name: "description", content: descricao },
      { property: "og:title", content: titulo },
      { property: "og:description", content: descricao },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:site_name", content: "Radar da Pesca" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: imagem },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: titulo },
      { name: "twitter:description", content: descricao },
      { name: "twitter:image", content: imagem },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
