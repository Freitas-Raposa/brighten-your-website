import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

/** Faixa de destaque na página inicial que leva à calculadora do prazo (/prazo). */
export function BannerPrazo() {
  return (
    <Link
      to="/prazo"
      className="group mb-5 block overflow-hidden rounded-2xl border-2 border-sunset bg-gradient-to-r from-sunset to-amber-400 p-4 text-sunset-foreground shadow-lg transition hover:shadow-xl sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <RelogioAndando />
          <div>
            <p className="text-xl font-extrabold leading-tight sm:text-2xl">
              ⏰ O prazo do seu Seguro-Defeso está correndo!
            </p>
            <p className="mt-1 text-base font-medium leading-snug">
              Veja em 1 minuto <strong>quantos dias faltam</strong> para abrir ou para{" "}
              <strong>acabar o prazo</strong> na sua cidade.
            </p>
          </div>
        </div>
        <span className="inline-flex flex-none items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-extrabold uppercase tracking-wide text-primary-foreground shadow-md transition group-hover:translate-x-1">
          Ver meu prazo agora <ArrowRight className="h-5 w-5" />
        </span>
      </div>
    </Link>
  );
}

/** Relógio com os ponteiros girando, só para ilustrar o tempo passando. */
function RelogioAndando() {
  const marcas = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-white shadow-md ring-4 ring-white/50">
      <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="white" stroke="currentColor" strokeWidth="2.5" className="text-primary" />
        {marcas.map((g) => (
          <line
            key={g}
            x1="24"
            y1="5.5"
            x2="24"
            y2={g % 90 === 0 ? "10" : "8"}
            stroke="currentColor"
            strokeWidth={g % 90 === 0 ? 2.2 : 1.4}
            strokeLinecap="round"
            className="text-primary"
            transform={`rotate(${g} 24 24)`}
          />
        ))}
        <g className="relogio-minutos">
          <line x1="24" y1="24" x2="24" y2="13" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-primary" />
        </g>
        <g className="relogio-segundos">
          <line x1="24" y1="28" x2="24" y2="8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="text-sunset" />
        </g>
        <circle cx="24" cy="24" r="2.4" fill="currentColor" className="text-sunset" />
      </svg>
    </span>
  );
}
