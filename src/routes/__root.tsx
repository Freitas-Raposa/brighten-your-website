import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { MenuInferior } from "../components/MenuInferior";
import { GA_MEASUREMENT_ID } from "../lib/site";

function NotFoundComponent() {
  // Tarefa 32 — página de erro amigável, com busca e atalhos
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md text-center">
        <p className="text-6xl font-bold text-primary">404</p>
        <h1 className="mt-3 text-2xl font-bold text-foreground">
          Esta página não existe ou mudou de lugar
        </h1>
        <p className="mt-2 text-base text-muted-foreground">Procure aqui o que você queria ver:</p>
        <form action="/busca" method="get" className="mt-4 flex gap-2">
          <input
            type="search"
            name="q"
            placeholder="Ex.: Raposa, camarão, RGP"
            aria-label="Buscar no Radar da Pesca"
            className="min-w-0 flex-1 rounded-xl border border-input bg-card px-3 py-2.5 text-base"
          />
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 font-bold text-primary-foreground"
          >
            Buscar
          </button>
        </form>
        <ul className="mt-6 grid gap-2 text-left">
          {ATALHOS.map(([to, label]) => (
            <li key={to}>
              <a
                href={to}
                className="block rounded-xl border border-border bg-card px-4 py-3 font-semibold text-primary hover:border-primary/50"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const ATALHOS: [string, string][] = [
  ["/", "Página inicial — notícias da pesca"],
  ["/seguro-defeso", "Guia completo do Seguro-Defeso"],
  ["/entrevista-seguro-defeso", "Entrevista do Seguro-Defeso por cidade"],
  ["/prazo", "Meu prazo do Seguro-Defeso"],
  ["/calendario-defesos", "Calendário dos defesos"],
];

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          A página não carregou
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Algo deu errado do nosso lado ou a internet caiu. Tente de novo ou volte para o início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar de novo
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Ir para o início
          </a>
          <a
            href="/busca"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Buscar
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Radar da Pesca — Notícias de Pesca em um só lugar" },
      {
        name: "description",
        content:
          "Todas as notícias de pesca esportiva, rios, mar e legislação reunidas em um só lugar.",
      },
      { name: "author", content: "Radar da Pesca" },
      { property: "og:title", content: "Radar da Pesca — Notícias de Pesca" },
      {
        property: "og:description",
        content:
          "Todas as notícias de pesca esportiva, rios, mar e legislação reunidas em um só lugar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#0e4a57" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Radar da Pesca" },
    ],
    scripts: GA_MEASUREMENT_ID
      ? [
          { src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`, async: true },
          {
            children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{anonymize_ip:true});`,
          },
        ]
      : [],
    links: [
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icones/icone-180.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Tarefa 23 — guarda o essencial para abrir sem internet e permite instalar na tela inicial
  useEffect(() => {
    if (!("serviceWorker" in navigator) || location.hostname === "localhost") return;
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      {/* espaço para o menu fixo do celular não cobrir o fim da página */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      <MenuInferior />
    </QueryClientProvider>
  );
}
