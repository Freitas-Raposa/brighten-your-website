import { createFileRoute, redirect } from "@tanstack/react-router";

// Página antiga do guia nacional: agora tudo está no Guia completo do Seguro-Defeso (/seguro-defeso).
export const Route = createFileRoute("/guia/seguro-defeso-brasil")({
  beforeLoad: () => {
    throw redirect({ to: "/seguro-defeso", statusCode: 301 });
  },
});
