import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { SeloFonte } from "@/components/SeloFonte";
import { PLANILHA_DEFESOS_PDF, REFERENCIAS_CONFERIDAS_EM } from "@/lib/acompanhamento";
import {
  DEFESOS,
  ESTADOS,
  MESES,
  defesosDoEstado,
  formatarDiaMes,
  hojeBR,
  mesesDoDefeso,
  nomeEstado,
} from "@/lib/defesos";
import { lerFavorito } from "@/lib/minha-cidade";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";
import { useEffect } from "react";

const URL = `${SITE_URL}/calendario-defesos`;
const TITULO = `Calendário dos defesos por estado e mês — ${SITE_NAME}`;
const DESC =
  "Veja em quais meses há defeso no seu estado (piracema e camarão), com o ato oficial de cada período.";

export const Route = createFileRoute("/calendario-defesos")({
  validateSearch: (s: Record<string, unknown>): { estado?: string } =>
    typeof s["estado"] === "string" && ESTADOS.some((e) => e.sigla === s["estado"])
      ? { estado: s["estado"] as string }
      : {},
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: CalendarioPage,
});

function CalendarioPage() {
  const busca = Route.useSearch();
  const navigate = Route.useNavigate();
  const [estado, setEstado] = useState(busca.estado ?? "MA");
  useEffect(() => {
    if (!busca.estado) {
      const f = lerFavorito();
      if (f) setEstado(f.estado);
    }
  }, [busca.estado]);

  const defesos = defesosDoEstado(estado);
  const mesAtual = hojeBR().getUTCMonth() + 1;
  const [mes, setMes] = useState(mesAtual);
  const noMes = defesos.filter((d) => mesesDoDefeso(d).includes(mes));

  return (
    <PaginaSimples titulo={TITULO} url={URL}>
      <h1 className="flex items-center gap-2 text-3xl font-bold">
        <CalendarDays className="h-8 w-8 text-primary" /> Calendário dos defesos
      </h1>
      <p className="mt-2 text-muted-foreground">
        Escolha o estado e toque no mês para ver o que está em defeso.
      </p>

      <label className="mt-4 block text-sm font-semibold">
        Estado
        <select
          value={estado}
          onChange={(e) => {
            setEstado(e.target.value);
            void navigate({ search: { estado: e.target.value }, replace: true });
          }}
          className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base sm:w-72"
        >
          {ESTADOS.map((e) => (
            <option key={e.sigla} value={e.sigla}>
              {e.nome}
              {DEFESOS.some((d) => d.estados.includes(e.sigla)) ? "" : " (a confirmar)"}
            </option>
          ))}
        </select>
      </label>

      {defesos.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-sunset/50 bg-accent p-5 text-accent-foreground">
          Defesos de {nomeEstado(estado)}: <strong>a confirmar</strong>. Ainda não conferimos os
          períodos deste estado na fonte oficial.{" "}
          <a
            href={PLANILHA_DEFESOS_PDF}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            Ver a planilha oficial de defesos do MPA
          </a>
          .
        </p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {MESES.map((nome, i) => {
              const m = i + 1;
              const qtd = defesos.filter((d) => mesesDoDefeso(d).includes(m)).length;
              const ativo = m === mes;
              return (
                <button
                  key={nome}
                  type="button"
                  onClick={() => setMes(m)}
                  aria-pressed={ativo}
                  className={`rounded-xl border p-2 text-left ${
                    ativo
                      ? "border-primary bg-primary text-primary-foreground"
                      : qtd
                        ? "border-sunset/60 bg-sunset/15"
                        : "border-border bg-card"
                  }`}
                >
                  <span className="block text-sm font-bold">{nome.slice(0, 3)}</span>
                  <span className="block text-xs">
                    {qtd ? `${qtd} defeso${qtd > 1 ? "s" : ""}` : "—"}
                  </span>
                  {m === mesAtual && (
                    <span className="block text-[10px] font-semibold uppercase">mês atual</span>
                  )}
                </button>
              );
            })}
          </div>

          <h2 className="mt-6 text-xl font-bold">
            {MESES[mes - 1]} em {nomeEstado(estado)}
          </h2>
          {noMes.length === 0 ? (
            <p className="mt-2 text-muted-foreground">
              Nenhum dos defesos conferidos cai neste mês.
            </p>
          ) : (
            <ul className="mt-2 grid gap-3">
              {noMes.map((d) => (
                <li key={d.id} className="rounded-xl border border-border bg-card p-4">
                  <p className="text-lg font-bold">{d.titulo}</p>
                  <p className="font-semibold text-primary">
                    {formatarDiaMes(d.inicio)} a {formatarDiaMes(d.fim)}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{d.area}</p>
                  <a
                    href={d.fonte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm text-primary underline"
                  >
                    {d.ato}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-muted-foreground">
            Outros defesos de espécies específicas podem existir no estado: confira sempre a
            planilha oficial do MPA.
          </p>
        </>
      )}

      <p className="mt-6 rounded-2xl border border-primary bg-primary/5 p-4">
        <Link to="/prazo" className="text-lg font-bold text-primary underline">
          🗓️ Ver quantos dias faltam para pedir o seguro na sua cidade
        </Link>
      </p>

      <p className="mt-6">
        <Link to="/mapa-entrevistas" className="font-semibold text-primary underline">
          Ver o mapa das entrevistas no Maranhão
        </Link>
      </p>

      <SeloFonte
        className="mt-6"
        atualizadoEm={REFERENCIAS_CONFERIDAS_EM}
        fontes={[{ nome: "Planilha oficial de defesos vigentes (MPA)", url: PLANILHA_DEFESOS_PDF }]}
      />
    </PaginaSimples>
  );
}
