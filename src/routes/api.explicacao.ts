import { createFileRoute } from "@tanstack/react-router";

// Lista (GET), salva (POST) e apaga (DELETE) as explicações do Radar. Salvar e apagar pedem a senha do painel.
export const Route = createFileRoute("/api/explicacao")({
  server: {
    handlers: {
      GET: async () => (await import("@/lib/explicacao.server")).listarExplicacoesResposta(),
      POST: async ({ request }) => (await import("@/lib/explicacao.server")).salvarExplicacaoResposta(request),
      DELETE: async ({ request }) => (await import("@/lib/explicacao.server")).apagarExplicacaoResposta(request),
    },
  },
});
