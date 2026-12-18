import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BellRing, CalendarClock, MapPin, Pencil, Star } from "lucide-react";
import { NoticiasCidade } from "@/components/AcompanhamentoDefeso";
import {
  CICLO_ATUAL,
  MUNICIPIOS_MA,
  PLANILHA_DEFESOS_PDF,
  cicloAtualPublicado,
  citySlug,
  findMunicipioMA,
} from "@/lib/acompanhamento";
import {
  ESTADOS,
  URL_CODEFAT_1045,
  defesosDoEstado,
  formatarData,
  nomeEstado,
  periodoAtualOuProximo,
  situacaoDoPrazo,
  type Defeso,
} from "@/lib/defesos";
import { guardarFavorito, lerFavorito, type Favorito } from "@/lib/minha-cidade";

/** Tarefa 24 — "Minha cidade": defeso, entrevista e notícias da cidade salva, com contagem regressiva. */
export function MinhaCidade() {
  const [favorito, setFavorito] = useState<Favorito | null>(null);
  const [carregado, setCarregado] = useState(false);
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    setFavorito(lerFavorito());
    setCarregado(true);
  }, []);

  if (!carregado) return null;

  if (!favorito || editando) {
    return (
      <EscolherCidade
        inicial={favorito}
        aoSalvar={(f) => {
          guardarFavorito(f);
          setFavorito(f);
          setEditando(false);
        }}
        aoCancelar={favorito ? () => setEditando(false) : undefined}
      />
    );
  }

  return <PainelCidade favorito={favorito} aoTrocar={() => setEditando(true)} />;
}

function EscolherCidade({
  inicial,
  aoSalvar,
  aoCancelar,
}: {
  inicial: Favorito | null;
  aoSalvar: (f: Favorito) => void;
  aoCancelar?: (() => void) | undefined;
}) {
  const [estado, setEstado] = useState(inicial?.estado ?? "MA");
  const [cidade, setCidade] = useState(inicial?.cidade ?? "");
  const [erro, setErro] = useState("");

  return (
    <section
      aria-label="Escolher minha cidade"
      className="mt-6 rounded-2xl border-2 border-primary/40 bg-card p-5"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Star className="h-5 w-5 text-sunset" /> Salve sua cidade
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Ao voltar, o site mostra primeiro o defeso, a entrevista e as notícias da sua cidade, com os
        dias que faltam para o prazo. Fica guardado só neste celular.
      </p>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-[10rem_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          let nome = cidade.trim();
          if (estado === "MA") {
            const achou = findMunicipioMA(nome);
            if (!achou) {
              setErro("Escolha um município do Maranhão na lista.");
              return;
            }
            nome = achou;
          }
          setErro("");
          aoSalvar({ estado, cidade: nome });
        }}
      >
        <label className="text-sm font-semibold">
          Estado
          <select
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              setCidade("");
            }}
            className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
          >
            {ESTADOS.map((e) => (
              <option key={e.sigla} value={e.sigla}>
                {e.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Cidade
          <input
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            list={estado === "MA" ? "minha-cidade-ma" : undefined}
            placeholder={estado === "MA" ? "Ex.: Raposa" : "Nome da cidade (opcional)"}
            className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
          />
          {estado === "MA" && (
            <datalist id="minha-cidade-ma">
              {MUNICIPIOS_MA.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          )}
        </label>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="rounded-xl bg-primary px-5 py-2.5 text-base font-bold text-primary-foreground"
          >
            Salvar
          </button>
          {aoCancelar && (
            <button
              type="button"
              onClick={aoCancelar}
              className="rounded-xl border border-border px-4 py-2.5 text-base"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      {erro && <p className="mt-2 text-sm font-semibold text-destructive">{erro}</p>}
    </section>
  );
}

function PainelCidade({ favorito, aoTrocar }: { favorito: Favorito; aoTrocar: () => void }) {
  const { estado, cidade } = favorito;
  const defesos = defesosDoEstado(estado);
  const ehMA = estado === "MA" && Boolean(cidade);
  const ciclo = cicloAtualPublicado();
  const local = cidade ? `${cidade} (${estado})` : nomeEstado(estado);

  return (
    <section
      aria-label={`Minha cidade: ${local}`}
      className="mt-6 overflow-hidden rounded-2xl border-2 border-primary bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-primary px-4 py-3 text-primary-foreground">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <MapPin className="h-5 w-5" /> Minha cidade: {local}
        </h2>
        <button
          type="button"
          onClick={aoTrocar}
          className="inline-flex items-center gap-1 text-sm font-semibold underline"
        >
          <Pencil className="h-4 w-4" /> Trocar
        </button>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold">
            <CalendarClock className="h-5 w-5 text-primary" /> Defeso e prazo para pedir o
            Seguro-Defeso
          </h3>
          {defesos.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Período do defeso de {nomeEstado(estado)}: <strong>a confirmar</strong>. Ainda não
              conferimos na fonte oficial.{" "}
              <a
                href={PLANILHA_DEFESOS_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline"
              >
                Ver a planilha oficial de defesos (MPA)
              </a>
            </p>
          ) : (
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {defesos.map((d) => (
                <CartaoPrazo key={d.id} defeso={d} />
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Prazo calculado pela{" "}
            <a
              href={URL_CODEFAT_1045}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Resolução CODEFAT nº 1.045/2026
            </a>{" "}
            (de 30 dias antes até 90 dias depois do início do defeso). Vale sempre o prazo escrito
            no seu pedido.
          </p>
        </div>

        {ehMA && (
          <div>
            <h3 className="text-base font-bold">Entrevista do Seguro-Defeso em {cidade}</h3>
            <p className="mt-1 text-sm">
              {ciclo?.municipiosMA
                ? ciclo.municipiosMA.includes(cidade)
                  ? `${cidade} está na lista oficial do ciclo ${ciclo.ciclo} (fim: ${ciclo.fim}).`
                  : `${cidade} não está na lista oficial do ciclo ${ciclo.ciclo}.`
                : `Ainda não saiu publicação oficial com as cidades da entrevista do ciclo ${CICLO_ATUAL}.`}{" "}
              <Link
                to="/entrevista-seguro-defeso/$cidade"
                params={{ cidade: citySlug(cidade) }}
                className="font-semibold text-primary underline"
              >
                Ver a situação completa
              </Link>
            </p>
          </div>
        )}

        <Link
          to="/alertas"
          className="flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground"
        >
          <BellRing className="h-5 w-5" /> Quero receber aviso de prazo e entrevista da minha cidade
        </Link>

        {ehMA && (
          <div>
            <h3 className="text-base font-bold">Notícias de {cidade}</h3>
            <NoticiasCidade city={cidade} />
          </div>
        )}
      </div>
    </section>
  );
}

function CartaoPrazo({ defeso }: { defeso: Defeso }) {
  const periodo = periodoAtualOuProximo(defeso);
  const s = situacaoDoPrazo(defeso);
  return (
    <li className="rounded-xl border border-border bg-background p-3">
      <p className="font-bold">{defeso.titulo}</p>
      <p className="text-sm text-muted-foreground">
        Defeso: {formatarData(periodo.inicio)} a {formatarData(periodo.fim)}
      </p>
      {s.tipo === "aberto" && (
        <p className="mt-2 text-base font-bold text-primary">
          Prazo aberto:{" "}
          {s.dias === 0
            ? "hoje é o último dia!"
            : `faltam ${s.dias} ${s.dias === 1 ? "dia" : "dias"}`}{" "}
          <span className="block text-xs font-normal text-muted-foreground">
            até {formatarData(s.prazo.fim)}
          </span>
        </p>
      )}
      {s.tipo === "antes" && (
        <p className="mt-2 text-base font-bold text-sunset">
          Pedido abre em {s.dias} {s.dias === 1 ? "dia" : "dias"}
          <span className="block text-xs font-normal text-muted-foreground">
            de {formatarData(s.prazo.inicio)} a {formatarData(s.prazo.fim)}
          </span>
        </p>
      )}
      {s.tipo === "fechado" && (
        <p className="mt-2 text-sm font-semibold text-muted-foreground">
          Prazo deste período encerrado em {formatarData(s.prazo.fim)}.
        </p>
      )}
      <a
        href={defeso.fonte}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 block text-xs text-primary underline"
      >
        {defeso.ato}
      </a>
    </li>
  );
}
