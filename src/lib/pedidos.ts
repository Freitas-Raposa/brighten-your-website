/** Tarefas 29 e 31 — validação que serve no navegador e no servidor. */
import { ESTADOS } from "./defesos";

export type CanalAlerta = "whatsapp" | "email";
export type AssuntoAlerta = "prazo" | "entrevista";

export interface Alerta {
  id: string;
  token: string;
  nome: string;
  canal: CanalAlerta;
  contato: string;
  estado: string;
  cidade: string;
  assuntos: AssuntoAlerta[];
  autorizadoEm: string;
  /** Texto exato que a pessoa marcou ao autorizar. */
  textoAutorizacao: string;
  canceladoEm?: string;
}

export interface Orcamento {
  id: string;
  empresa: string;
  nome: string;
  whatsapp: string;
  email: string;
  formato: string;
  mensagem: string;
  criadoEm: string;
}

export const TEXTO_AUTORIZACAO =
  "Autorizo o Radar da Pesca a me mandar avisos de prazo e entrevista do Seguro-Defeso da cidade escolhida, pelo canal escolhido. Sei que posso cancelar quando quiser com 1 toque no link de cancelamento.";

export const FORMATOS_ANUNCIO = [
  "Imagem na área de propagandas (página inicial)",
  "Vídeo curto (até 30 segundos)",
  "Destaque fixo no topo por 1 mês",
  "Ainda não sei — quero orientação",
];

export function soDigitos(v: string): string {
  return v.replace(/\D/g, "");
}

export function whatsappValido(v: string): boolean {
  const d = soDigitos(v);
  return (
    d.length === 10 ||
    d.length === 11 ||
    ((d.length === 12 || d.length === 13) && d.startsWith("55"))
  );
}

export function emailValido(v: string): boolean {
  return /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(v.trim());
}

/** Número no formato do wa.me (com 55). */
export function whatsappInternacional(v: string): string {
  const d = soDigitos(v);
  return d.startsWith("55") && d.length >= 12 ? d : `55${d}`;
}

// eslint-disable-next-line no-control-regex -- tira caracteres de controle do texto digitado
const limpa = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);

export function validarAlerta(
  dados: Record<string, unknown>,
):
  | { ok: true; valor: Omit<Alerta, "id" | "token" | "autorizadoEm" | "textoAutorizacao"> }
  | { ok: false; erro: string } {
  if (dados["autorizo"] !== true)
    return { ok: false, erro: "Marque a autorização para receber os avisos." };
  const canal =
    dados["canal"] === "email" ? "email" : dados["canal"] === "whatsapp" ? "whatsapp" : null;
  if (!canal) return { ok: false, erro: "Escolha WhatsApp ou e-mail." };
  const contato = limpa(dados["contato"], 200);
  if (canal === "whatsapp" && !whatsappValido(contato))
    return { ok: false, erro: "Digite o WhatsApp com DDD. Ex.: (98) 99999-9999" };
  if (canal === "email" && !emailValido(contato))
    return { ok: false, erro: "Digite um e-mail válido." };
  const estado = limpa(dados["estado"], 2).toUpperCase();
  if (!ESTADOS.some((e) => e.sigla === estado)) return { ok: false, erro: "Escolha o estado." };
  const cidade = limpa(dados["cidade"], 80);
  if (!cidade) return { ok: false, erro: "Digite a cidade." };
  const brutos = Array.isArray(dados["assuntos"]) ? (dados["assuntos"] as unknown[]) : [];
  const assuntos = (["prazo", "entrevista"] as const).filter((a) => brutos.includes(a));
  if (assuntos.length === 0) return { ok: false, erro: "Escolha pelo menos um tipo de aviso." };
  return {
    ok: true,
    valor: {
      nome: limpa(dados["nome"], 80),
      canal,
      contato: canal === "whatsapp" ? soDigitos(contato) : contato.toLowerCase(),
      estado,
      cidade,
      assuntos: [...assuntos],
    },
  };
}

export function validarOrcamento(
  dados: Record<string, unknown>,
): { ok: true; valor: Omit<Orcamento, "id" | "criadoEm"> } | { ok: false; erro: string } {
  const empresa = limpa(dados["empresa"], 120);
  const nome = limpa(dados["nome"], 80);
  const whatsapp = limpa(dados["whatsapp"], 30);
  const email = limpa(dados["email"], 200);
  if (!empresa) return { ok: false, erro: "Digite o nome da empresa." };
  if (!nome) return { ok: false, erro: "Digite seu nome." };
  if (!whatsapp && !email)
    return { ok: false, erro: "Deixe um WhatsApp ou e-mail para a resposta." };
  if (whatsapp && !whatsappValido(whatsapp))
    return { ok: false, erro: "WhatsApp com DDD. Ex.: (98) 99999-9999" };
  if (email && !emailValido(email)) return { ok: false, erro: "E-mail inválido." };
  const formato = FORMATOS_ANUNCIO.includes(String(dados["formato"]))
    ? String(dados["formato"])
    : "Ainda não sei — quero orientação";
  return {
    ok: true,
    valor: {
      empresa,
      nome,
      whatsapp: soDigitos(whatsapp),
      email: email.toLowerCase(),
      formato,
      mensagem: limpa(dados["mensagem"], 1000),
    },
  };
}
