import { BadgeCheck, Clock, TriangleAlert } from "lucide-react";
import type { Selo } from "@/lib/arquivo";

export function SeloNaoConfirmada() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sunset px-2.5 py-1 font-bold text-sunset-foreground">
      <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
      Fonte não confirmada
    </span>
  );
}

/** Selo de cada notícia do arquivo. Imprensa com site no ar não leva selo. */
export function SeloNoticia({ selo }: { selo: Selo }) {
  if (selo === "nao_confirmada") return <SeloNaoConfirmada />;
  if (selo === "oficial") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 font-bold text-primary-foreground">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Fonte oficial
      </span>
    );
  }
  if (selo === "em_conferencia") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-semibold text-muted-foreground">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Fonte em conferência
      </span>
    );
  }
  return null;
}
