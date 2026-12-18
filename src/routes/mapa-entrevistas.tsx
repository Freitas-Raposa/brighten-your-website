import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Map as MapaIcone } from "lucide-react";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { SeloFonte } from "@/components/SeloFonte";
import {
  CICLOS_ENTREVISTA,
  CICLO_ATUAL,
  cicloAtualPublicado,
  citySlug,
} from "@/lib/acompanhamento";
import { lerFavorito } from "@/lib/minha-cidade";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const URL = `${SITE_URL}/mapa-entrevistas`;
const TITULO = `Mapa das entrevistas do Seguro-Defeso no Maranhão — ${SITE_NAME}`;
const DESC =
  "Toque na sua cidade no mapa do Maranhão para ver a situação da entrevista do Seguro-Defeso, com a fonte oficial.";

interface MapaDados {
  largura: number;
  altura: number;
  municipios: { nome: string; d: string; cx: number; cy: number }[];
}

export const Route = createFileRoute("/mapa-entrevistas")({
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: MapaPage,
});

function MapaPage() {
  const navigate = useNavigate();
  const [dados, setDados] = useState<MapaDados | null>(null);
  const [erro, setErro] = useState(false);
  const [minha, setMinha] = useState("");
  const [tocada, setTocada] = useState("");

  const atual = cicloAtualPublicado();
  const ciclo = atual ?? [...CICLOS_ENTREVISTA].reverse().find((c) => c.municipiosMA) ?? null;
  const comEntrevista = useMemo(() => new Set(ciclo?.municipiosMA ?? []), [ciclo]);

  useEffect(() => {
    // o desenho (66 KB) só é baixado nesta página e fica guardado para uso sem internet
    fetch("/dados/mapa-ma.json")
      .then((r) => (r.ok ? (r.json() as Promise<MapaDados>) : Promise.reject(new Error("mapa"))))
      .then(setDados)
      .catch(() => setErro(true));
    const f = lerFavorito();
    if (f?.estado === "MA") setMinha(f.cidade);
  }, []);

  const abrir = (nome: string) =>
    void navigate({ to: "/entrevista-seguro-defeso/$cidade", params: { cidade: citySlug(nome) } });

  return (
    <PaginaSimples titulo={TITULO} url={URL}>
      <h1 className="flex items-center gap-2 text-3xl font-bold">
        <MapaIcone className="h-8 w-8 text-primary" /> Mapa das entrevistas no Maranhão
      </h1>
      <p className="mt-2 text-muted-foreground">
        {atual
          ? `Cidades em destaque: lista oficial do ciclo ${atual.ciclo}.`
          : `A lista oficial do ciclo ${CICLO_ATUAL} ainda não saiu. Em destaque: as cidades do ciclo ${ciclo?.ciclo ?? "anterior"}, só para consulta.`}{" "}
        Toque numa cidade para abrir a situação dela.
      </p>

      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-sunset" /> Teve/tem entrevista ({ciclo?.ciclo})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-border bg-card" /> Fora da lista
        </span>
        {minha && (
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-primary" /> Minha cidade ({minha})
          </span>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-[oklch(0.95_0.02_220)]">
        {erro ? (
          <p className="p-6 text-center text-muted-foreground">
            Não foi possível carregar o mapa. Confira a internet.
          </p>
        ) : !dados ? (
          <p className="p-6 text-center text-muted-foreground">Carregando o mapa…</p>
        ) : (
          <svg
            viewBox={`0 0 ${dados.largura} ${dados.altura}`}
            role="img"
            aria-label="Mapa dos municípios do Maranhão"
            className="h-auto w-full"
          >
            {dados.municipios.map((m) => {
              const cor =
                m.nome === minha
                  ? "var(--primary)"
                  : comEntrevista.has(m.nome)
                    ? "var(--sunset)"
                    : "var(--card)";
              return (
                <path
                  key={m.nome}
                  d={m.d}
                  fill={cor}
                  stroke="var(--border)"
                  strokeWidth={m.nome === tocada ? 2.5 : 0.6}
                  className="cursor-pointer hover:opacity-80"
                  onClick={() => abrir(m.nome)}
                  onMouseEnter={() => setTocada(m.nome)}
                >
                  <title>{m.nome}</title>
                </path>
              );
            })}
          </svg>
        )}
      </div>

      {ciclo?.municipiosMA && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">Cidades em destaque ({ciclo.municipiosMA.length})</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {[...ciclo.municipiosMA]
              .sort((a, b) => a.localeCompare(b, "pt-BR"))
              .map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => abrir(c)}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold hover:border-primary"
                  >
                    {c}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      )}

      <SeloFonte
        className="mt-6"
        atualizadoEm="17/12/2026"
        fontes={[
          ...(ciclo?.municipiosFonteUrl
            ? [
                {
                  nome: "Lista de municípios do ciclo (Fundacentro)",
                  url: ciclo.municipiosFonteUrl,
                },
              ]
            : []),
          ...(ciclo ? [{ nome: `Prazo do ciclo ${ciclo.ciclo} (MTE)`, url: ciclo.fonte }] : []),
          {
            nome: "Limites dos municípios: IBGE (via geodata-br)",
            url: "https://github.com/tbrugz/geodata-br",
          },
        ]}
      />
    </PaginaSimples>
  );
}
