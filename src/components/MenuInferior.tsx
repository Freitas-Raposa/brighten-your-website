import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Home, Megaphone, MessagesSquare, Newspaper } from "lucide-react";

/** Tarefa 26 — menu fixo simples no celular (some no computador). */
const ITENS = [
  { to: "/", label: "Início", icone: Home },
  { to: "/seguro-defeso", label: "Seguro-Defeso", icone: BookOpen },
  { to: "/entrevista-seguro-defeso", label: "Entrevistas", icone: MessagesSquare },
  { to: "/busca", label: "Notícias", icone: Newspaper },
  { to: "/anuncie", label: "Anuncie", icone: Megaphone },
] as const;

export function MenuInferior() {
  const caminho = useRouterState({ select: (s) => s.location.pathname });
  if (caminho.startsWith("/admin")) return null;
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {ITENS.map(({ to, label, icone: Icone }) => {
          const ativo = to === "/" ? caminho === "/" : caminho.startsWith(to);
          return (
            <li key={to}>
              <Link
                to={to}
                className={`flex flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-semibold leading-tight ${
                  ativo ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icone className="h-5 w-5" />
                <span className="text-center">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
