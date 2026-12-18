import { createFileRoute } from "@tanstack/react-router";

// Tarefa 31: pedido de orçamento de anúncio.
export const Route = createFileRoute("/api/orcamento")({
  server: {
    handlers: {
      POST: async ({ request }) => (await import("@/lib/pedidos.server")).pedirOrcamento(request),
    },
  },
});
