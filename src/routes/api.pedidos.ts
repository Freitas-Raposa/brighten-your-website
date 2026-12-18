import { createFileRoute } from "@tanstack/react-router";

// Painel: lista avisos ativos e pedidos de orçamento (pede a senha do /admin).
export const Route = createFileRoute("/api/pedidos")({
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/pedidos.server")).listarPedidos(request),
    },
  },
});
