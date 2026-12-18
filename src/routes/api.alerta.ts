import { createFileRoute } from "@tanstack/react-router";

// Tarefa 29: POST inscreve; DELETE cancela (com o código do link de cancelamento).
export const Route = createFileRoute("/api/alerta")({
  server: {
    handlers: {
      POST: async ({ request }) => (await import("@/lib/pedidos.server")).inscreverAlerta(request),
      DELETE: async ({ request }) => (await import("@/lib/pedidos.server")).cancelarAlerta(request),
    },
  },
});
