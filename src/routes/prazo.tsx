import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import { metaPagina, PaginaSimples } from "@/components/PaginaSimples";
import { SeloFonte } from "@/components/SeloFonte";
import { linkWhatsApp } from "@/components/CompartilharWhatsApp";
import { PLANILHA_DEFESOS_PDF, REFERENCIAS_CONFERIDAS_EM } from "@/lib/acompanhamento";
import {
  ESTADOS,
  URL_CODEFAT_1045,
  defesosDoEstado,
  diasEntre,
  formatarData,
  hojeBR,
  nomeEstado,
  periodoAtualOuProximo,
  prazoDoPedido,
  type Periodo,
} from "@/lib/defesos";
import { guardarFavorito, lerFavorito } from "@/lib/minha-cidade";
import MUNICIPIOS from "@/lib/municipios-br.json";
import { HERO_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/site";

const URL = `${SITE_URL}/prazo`;
const TITULO = `Calculadora de prazo do Seguro-Defeso — ${SITE_NAME}`;
const DESC =
  "Escolha o estado e a cidade e veja se o pedido do Seguro-Defeso já abriu, quantos dias faltam e o último dia para pedir.";

const DIA_MS = 24 * 60 * 60 * 1000;
const LISTA_MUN = MUNICIPIOS as Record<string, string[]>;

export const Route = createFileRoute("/prazo")({
  head: () => metaPagina(TITULO, DESC, URL, HERO_IMAGE_URL),
  component: PrazoPage,
});

/** Um cartão = um defeso já com as datas do ciclo certo. */
interface Cartao {
  id: string;
  titulo: string;
  especies: string[];
  pesca: string;
  area: string;
  ato: string;
  fonte: string;
  periodo: Periodo;
  digitado?: boolean;
}

const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const plural = (n: number, palavra: string) => `${n} ${palavra}${n === 1 ? "" : "s"}`;

function listaEspecies(e: string[]): string {
  return e.length < 2 ? (e[0] ?? "") : `${e.slice(0, -1).join(", ")} e ${e[e.length - 1]}`;
}

function PrazoPage() {
  const [hoje, setHoje] = useState<Date | null>(null);
  const [estado, setEstado] = useState("");
  const [texto, setTexto] = useState("");
  const [cidade, setCidade] = useState("");
  const [abrirLista, setAbrirLista] = useState(false);
  const [marcado, setMarcado] = useState(-1);
  const [especie, setEspecie] = useState("");
  const [digitar, setDigitar] = useState(false);
  const [ini, setIni] = useState("");
  const [fim, setFim] = useState("");

  // a data de hoje só é lida no aparelho, para a conta não ficar presa no dia da montagem da página
  useEffect(() => {
    setHoje(hojeBR());
    const f = lerFavorito();
    if (f?.estado && LISTA_MUN[f.estado]) {
      setEstado(f.estado);
      if (f.cidade && LISTA_MUN[f.estado]?.includes(f.cidade)) {
        setCidade(f.cidade);
        setTexto(f.cidade);
      }
    }
  }, []);

  const sugestoes = useMemo(() => {
    const t = semAcento(texto.trim());
    if (!estado || !t || cidade) return [];
    const todas = LISTA_MUN[estado] ?? [];
    const comeca = todas.filter((n) => semAcento(n).startsWith(t));
    const contem = todas.filter((n) => !semAcento(n).startsWith(t) && semAcento(n).includes(t));
    return [...comeca, ...contem].slice(0, 30);
  }, [estado, texto, cidade]);

  const defesosEstado = useMemo(() => (estado ? defesosDoEstado(estado) : []), [estado]);
  const especiesEstado = useMemo(
    () => [...new Set(defesosEstado.flatMap((d) => d.especies))],
    [defesosEstado],
  );

  const cartoes: Cartao[] = useMemo(() => {
    if (!hoje) return [];
    if (digitar) {
      if (!ini || !fim) return [];
      const i = new Date(`${ini}T00:00:00Z`);
      const f = new Date(`${fim}T00:00:00Z`);
      if (Number.isNaN(i.getTime()) || Number.isNaN(f.getTime()) || f < i) return [];
      return [
        {
          id: "digitado",
          titulo: "Seu defeso",
          especies: ["Datas que você digitou"],
          pesca: "",
          area: "",
          ato: "",
          fonte: "",
          periodo: { inicio: i, fim: f },
          digitado: true,
        },
      ];
    }
    if (!cidade) return [];
    return defesosEstado
      .filter((d) => !especie || d.especies.includes(especie))
      .map((d) => ({
        id: d.id,
        titulo: d.titulo,
        especies: d.especies,
        pesca: d.pesca,
        area: d.area,
        ato: d.ato,
        fonte: d.fonte,
        periodo: periodoAtualOuProximo(d, hoje),
      }));
  }, [hoje, digitar, ini, fim, cidade, defesosEstado, especie]);

  // defesos que acontecem na mesma época
  const juntos = useMemo(() => {
    const s = new Set<string>();
    for (let a = 0; a < cartoes.length; a++)
      for (let b = a + 1; b < cartoes.length; b++) {
        const x = cartoes[a]!.periodo;
        const y = cartoes[b]!.periodo;
        if (x.inicio <= y.fim && y.inicio <= x.fim) {
          s.add(cartoes[a]!.id);
          s.add(cartoes[b]!.id);
        }
      }
    return s;
  }, [cartoes]);

  function trocarEstado(uf: string) {
    setEstado(uf);
    setTexto("");
    setCidade("");
    setEspecie("");
    setAbrirLista(false);
  }

  function escolherCidade(nome: string) {
    setCidade(nome);
    setTexto(nome);
    setAbrirLista(false);
    setEspecie("");
    guardarFavorito({ estado, cidade: nome });
  }

  const mostrarResultado = digitar ? cartoes.length > 0 : Boolean(cidade);

  return (
    <PaginaSimples titulo={TITULO} url={URL}>
      <h1 className="flex items-center gap-2 text-3xl font-bold">
        <CalendarClock className="h-8 w-8 text-primary" /> Meu prazo do Seguro-Defeso
      </h1>
      <p className="mt-2 text-muted-foreground">
        Diga onde você pesca e veja se já pode pedir e até quando.
      </p>

      <div className="mt-5 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <Passo n={1} ativo titulo="Seu estado" />
        <select
          value={estado}
          onChange={(e) => trocarEstado(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
        >
          <option value="">Escolha o estado</option>
          {ESTADOS.map((e) => (
            <option key={e.sigla} value={e.sigla}>
              {e.nome}
            </option>
          ))}
        </select>

        <Passo n={2} ativo={Boolean(estado)} titulo="Seu município" />
        <div className="relative">
          <input
            value={texto}
            disabled={!estado}
            autoComplete="off"
            placeholder={estado ? "Digite o nome da cidade" : "Escolha primeiro o estado"}
            onChange={(e) => {
              setTexto(e.target.value);
              setCidade("");
              setAbrirLista(true);
              setMarcado(-1);
            }}
            onFocus={() => setAbrirLista(true)}
            onBlur={() => setTimeout(() => setAbrirLista(false), 150)}
            onKeyDown={(e) => {
              if (!sugestoes.length) return;
              if (e.key === "ArrowDown") {
                setMarcado((m) => Math.min(m + 1, sugestoes.length - 1));
                e.preventDefault();
              } else if (e.key === "ArrowUp") {
                setMarcado((m) => Math.max(m - 1, 0));
                e.preventDefault();
              } else if (e.key === "Enter") {
                escolherCidade(sugestoes[Math.max(marcado, 0)]!);
                e.preventDefault();
              }
            }}
            className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base disabled:bg-muted disabled:text-muted-foreground"
          />
          {abrirLista && texto.trim() && !cidade && (
            <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-xl border border-input bg-card shadow-lg">
              {sugestoes.length === 0 ? (
                <li className="px-3 py-2.5 text-muted-foreground">Nenhuma cidade com esse nome</li>
              ) : (
                sugestoes.map((n, i) => (
                  <li key={n}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        escolherCidade(n);
                      }}
                      className={`block w-full border-b border-border px-3 py-2.5 text-left text-base ${
                        i === marcado ? "bg-accent" : "hover:bg-accent"
                      }`}
                    >
                      {n} <span className="text-xs font-bold text-muted-foreground">{estado}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Comece a digitar e toque na sua cidade.</p>

        <Passo
          n={3}
          ativo={Boolean(cidade) && especiesEstado.length > 0}
          titulo="O que você pesca?"
          extra="(se quiser)"
        />
        <select
          value={especie}
          disabled={!cidade || especiesEstado.length === 0}
          onChange={(e) => setEspecie(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base disabled:bg-muted disabled:text-muted-foreground"
        >
          <option value="">Todas as espécies</option>
          {especiesEstado.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setDigitar((d) => !d)}
          className="mt-3 text-sm text-primary underline"
        >
          {digitar ? "Voltar a escolher pela cidade" : "Prefiro digitar as datas do defeso"}
        </button>
        {digitar && (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="text-sm font-semibold">
              Defeso começa
              <input
                type="date"
                value={ini}
                onChange={(e) => setIni(e.target.value)}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
              />
            </label>
            <label className="text-sm font-semibold">
              Defeso termina
              <input
                type="date"
                value={fim}
                onChange={(e) => setFim(e.target.value)}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base"
              />
            </label>
          </div>
        )}
      </div>

      {mostrarResultado && hoje && (
        <section className="mt-5 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 className="text-xl font-bold">
            {digitar ? "Seu prazo" : `Defesos em ${cidade} – ${estado}`}
          </h2>

          {!digitar && defesosEstado.length === 0 && (
            <p className="mt-3 rounded-2xl border border-sunset/50 bg-accent p-4 text-accent-foreground">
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
              . Se você souber as datas, use “Prefiro digitar as datas do defeso”.
            </p>
          )}

          {juntos.size > 0 && (
            <div className="mt-3 rounded-2xl border-2 border-sunset bg-sunset/15 p-4 text-sm leading-relaxed">
              <p className="text-base font-bold">⚠️ Aqui tem mais de um defeso ao mesmo tempo</p>
              Você só pode receber <strong>um Seguro-Defeso por ano</strong>. Escolha o defeso da
              espécie que está no seu RGP e confira se a sua cidade fica na área do defeso. Em
              dúvida, procure a entidade de pesca da sua cidade (colônia, sindicato ou associação).
            </div>
          )}

          <div className="mt-3 grid gap-3">
            {cartoes.map((c) => (
              <CartaoDefeso key={c.id} c={c} hoje={hoje} junto={juntos.has(c.id)} cidade={cidade} />
            ))}
          </div>

          <div className="mt-4 rounded-xl border-l-4 border-primary bg-muted/50 p-3 text-sm leading-relaxed">
            <p>
              <strong>Como o Radar calcula:</strong> o pedido abre 30 dias antes do defeso começar e
              fecha 90 dias depois do início. Se o defeso dura 90 dias ou menos, fecha no último dia
              do defeso.
            </p>
            <p className="mt-1">
              <strong>Prazo extra:</strong> o governo pode dar mais tempo em casos especiais. Isso
              não é automático — o Radar avisa nas notícias quando sair.
            </p>
            <p className="mt-1">
              O pedido é feito no app Carteira de Trabalho Digital ou no Emprega Brasil. Em dúvida,
              procure a entidade de pesca da sua cidade (colônia, sindicato ou associação).
            </p>
          </div>
        </section>
      )}

      <p className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
        <Link to="/calendario-defesos" className="font-semibold text-primary underline">
          Ver o calendário dos defesos
        </Link>
        <Link to="/seguro-defeso" className="font-semibold text-primary underline">
          Guia completo do Seguro-Defeso
        </Link>
      </p>

      <SeloFonte
        className="mt-6"
        atualizadoEm={REFERENCIAS_CONFERIDAS_EM}
        fontes={[
          { nome: "Resolução Codefat/MTE nº 1.045/2026 (prazo do pedido)", url: URL_CODEFAT_1045 },
          { nome: "Planilha oficial de defesos vigentes (MPA)", url: PLANILHA_DEFESOS_PDF },
          {
            nome: "Lei 10.779/2003, art. 1º, § 5º (um benefício por ano)",
            url: "https://www.planalto.gov.br/ccivil_03/leis/2003/l10.779.htm",
          },
        ]}
      />
    </PaginaSimples>
  );
}

function Passo({
  n,
  ativo,
  titulo,
  extra,
}: {
  n: number;
  ativo: boolean;
  titulo: string;
  extra?: string;
}) {
  return (
    <p className={`mb-1.5 flex items-center gap-2 font-bold ${n > 1 ? "mt-4" : ""}`}>
      <span
        className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-sm text-primary-foreground ${
          ativo ? "bg-primary" : "bg-muted-foreground/40"
        }`}
      >
        {n}
      </span>
      {titulo}
      {extra && <span className="text-sm font-normal text-muted-foreground">{extra}</span>}
    </p>
  );
}

function CartaoDefeso({
  c,
  hoje,
  junto,
  cidade,
}: {
  c: Cartao;
  hoje: Date;
  junto: boolean;
  cidade: string;
}) {
  const prazo = prazoDoPedido(c.periodo);
  const abre = prazo.inicio;
  const fecha = prazo.fim;
  const nf = diasEntre(hoje, fecha);
  const liberada = new Date(c.periodo.fim.getTime() + DIA_MS);
  const nl = diasEntre(hoje, liberada);
  const pesca = c.pesca ? ` ${c.pesca}` : "";

  let status;
  if (hoje < abre) {
    const n = diasEntre(hoje, abre);
    status = (
      <div className="rounded-xl bg-sunset/20 p-3 text-center">
        <p className="text-lg font-extrabold">⏳ Ainda não abriu</p>
        <p className="text-sm">Faltam {plural(n, "dia")} para poder pedir</p>
      </div>
    );
  } else if (hoje <= fecha) {
    status = (
      <div className="rounded-xl bg-emerald-100 p-3 text-center text-emerald-900">
        <p className="text-lg font-extrabold">✅ Pode pedir agora</p>
      </div>
    );
  } else {
    status = (
      <div className="rounded-xl bg-red-100 p-3 text-center text-red-900">
        <p className="text-lg font-extrabold">⛔ Prazo encerrado</p>
        <p className="text-sm">Fechou em {formatarData(fecha)}</p>
      </div>
    );
  }

  // linha do tempo: 15 dias de folga de cada lado do prazo
  const a = new Date(abre.getTime() - 15 * DIA_MS);
  const b = new Date(fecha.getTime() + 15 * DIA_MS);
  const total = diasEntre(a, b);
  const pos = (d: Date) => Math.min(Math.max((diasEntre(a, d) / total) * 100, 0), 100);

  const mensagem = `🐟 *Seguro-Defeso – ${listaEspecies(c.especies)}*${
    cidade && !c.digitado ? ` (${cidade})` : ""
  }\nPode pedir de *${formatarData(abre)}* até *${formatarData(fecha)}*.\nVeja o prazo da sua cidade no Radar da Pesca:`;

  function lembrete() {
    const f = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");
    const nome = listaEspecies(c.especies);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Radar da Pesca//Prazo do Seguro-Defeso//PT",
      "BEGIN:VEVENT",
      `UID:${c.id}-abre-${f(abre)}@radardapesca`,
      `DTSTART;VALUE=DATE:${f(abre)}`,
      `SUMMARY:Abriu o pedido do Seguro-Defeso (${nome})`,
      "END:VEVENT",
      "BEGIN:VEVENT",
      `UID:${c.id}-fecha-${f(fecha)}@radardapesca`,
      `DTSTART;VALUE=DATE:${f(new Date(fecha.getTime() - 5 * DIA_MS))}`,
      `SUMMARY:Faltam 5 dias para fechar o Seguro-Defeso (${nome})`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    link.download = "prazo-seguro-defeso.ics";
    link.click();
  }

  return (
    <article
      className={`rounded-2xl border-2 p-4 ${junto ? "border-sunset" : "border-border"} bg-background`}
    >
      <p className="text-lg font-extrabold leading-tight">{c.titulo}</p>
      <p className="mb-3 mt-0.5 text-sm text-muted-foreground">🐟 {listaEspecies(c.especies)}</p>

      {status}

      {nf >= 0 && (
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground">
          <span className="min-w-[4.5rem] flex-none text-center text-4xl font-black leading-none">
            {nf}
          </span>
          <span className="text-base leading-snug">
            {nf === 0 ? (
              <>
                <strong>Hoje é o último dia</strong> para pedir!
              </>
            ) : (
              <>
                {nf === 1 ? "dia" : "dias"} para <strong>acabar o prazo</strong> de pedir o seguro
              </>
            )}
          </span>
        </div>
      )}

      <div className="relative mb-1 mt-6 h-3 rounded-full bg-muted">
        <div
          className="absolute top-0 h-3 rounded-full bg-emerald-500"
          style={{ left: `${pos(abre)}%`, width: `${pos(fecha) - pos(abre)}%` }}
        />
        <div className="absolute -top-2 h-7 w-[3px] bg-foreground" style={{ left: `${pos(hoje)}%` }}>
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-bold">
            hoje
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-muted/60 p-2 text-center">
          <span className="block text-xs text-muted-foreground">Pode pedir a partir de</span>
          <strong className="text-lg">{formatarData(abre)}</strong>
        </div>
        <div className="rounded-xl bg-muted/60 p-2 text-center">
          <span className="block text-xs text-muted-foreground">Último dia para pedir</span>
          <strong className="text-lg">{formatarData(fecha)}</strong>
        </div>
      </div>

      <div className="mt-3 space-y-1 rounded-xl bg-muted/60 p-3 text-sm leading-relaxed">
        <p>
          📅 <strong>Defeso:</strong> {formatarData(c.periodo.inicio)} a{" "}
          {formatarData(c.periodo.fim)}
        </p>
        <p>
          {nf >= 0 ? (
            <>
              📝 Faltam <strong>{plural(nf, "dia")}</strong> para acabar o prazo de dar entrada no
              seguro ({formatarData(fecha)})
            </>
          ) : (
            <>📝 O prazo para pedir o seguro acabou em {formatarData(fecha)}</>
          )}
        </p>
        <p>
          {nl > 0 ? (
            <>
              🎣 A pesca{pesca} volta a ser liberada em <strong>{plural(nl, "dia")}</strong> (
              {formatarData(liberada)})
            </>
          ) : (
            <>
              🎣 A pesca{pesca} já foi liberada em {formatarData(liberada)}
            </>
          )}
        </p>
        {c.area && (
          <p>
            📍 <strong>Área:</strong> {c.area}
          </p>
        )}
        {c.ato && (
          <p>
            📜 <strong>Norma:</strong>{" "}
            <a href={c.fonte} target="_blank" rel="noopener noreferrer" className="underline">
              {c.ato}
            </a>
          </p>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <a
          href={linkWhatsApp(mensagem, URL)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-whatsapp px-3 py-2.5 text-center text-sm font-bold text-whatsapp-foreground"
        >
          Mandar no WhatsApp
        </a>
        <button
          type="button"
          onClick={lembrete}
          className="rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground"
        >
          Lembrar no celular
        </button>
      </div>
    </article>
  );
}
