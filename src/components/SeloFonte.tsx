import { BadgeCheck, ExternalLink } from "lucide-react";
import { SITE_RESPONSAVEL } from "@/lib/site";

export interface FonteOficial {
  nome: string;
  url: string;
}

/** Tarefa 27 — responsável, data de atualização e selo "fonte oficial" com o link. */
export function SeloFonte({
  atualizadoEm,
  fontes,
  className = "",
}: {
  atualizadoEm: string;
  fontes: FonteOficial[];
  className?: string;
}) {
  return (
    <aside
      aria-label="Fonte e atualização"
      className={`rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed ${className}`}
    >
      <p className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
          <BadgeCheck className="h-3.5 w-3.5" />
          Fonte oficial
        </span>
        <span className="text-muted-foreground">
          Atualizado em <strong className="text-foreground">{atualizadoEm}</strong> · Responsável:{" "}
          {SITE_RESPONSAVEL}
        </span>
      </p>
      {fontes.length > 0 && (
        <ul className="mt-2 space-y-1">
          {fontes.map((f) => (
            <li key={f.url + f.nome}>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all font-semibold text-primary hover:underline"
              >
                {f.nome}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
