import { createFileRoute } from "@tanstack/react-router";

// Painel do arquivo de notícias: números (GET) e marcar/ocultar (POST). Pede a senha do /admin.
export const Route = createFileRoute("/api/arquivo")({
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/arquivo.server")).painelArquivo(request),
      POST: async ({ request }) => (await import("@/lib/arquivo.server")).mudarItemArquivo(request),
    },
  },
});
