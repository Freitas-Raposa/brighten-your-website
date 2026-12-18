import { describe, expect, it } from "vitest";
import {
  DEFESOS,
  formatarData,
  mesesDoDefeso,
  periodoAtualOuProximo,
  situacaoDoPrazo,
} from "@/lib/defesos";
import { validarAlerta, validarOrcamento } from "@/lib/pedidos";

const d = (id: string) => DEFESOS.find((x) => x.id === id)!;
const dia = (a: number, m: number, dd: number) => new Date(Date.UTC(a, m - 1, dd));

describe("defesos e prazo do pedido (CODEFAT 1.045/2026)", () => {
  it("camarão MA: prazo de 30 dias antes a 90 dias depois do início", () => {
    const s = situacaoDoPrazo(d("camarao-ma"), dia(2026, 12, 17));
    expect(s.tipo).toBe("aberto");
    expect(formatarData(s.prazo.inicio)).toBe("02/12/2026");
    expect(formatarData(s.prazo.fim)).toBe("01/04/2027");
  });

  it("piracema MA em andamento atravessa o ano", () => {
    const p = periodoAtualOuProximo(d("piracema-ma"), dia(2027, 2, 10));
    expect(formatarData(p.inicio)).toBe("01/12/2026");
    expect(formatarData(p.fim)).toBe("30/03/2027");
  });

  it("antes de abrir o prazo, conta os dias que faltam", () => {
    const s = situacaoDoPrazo(d("camarao-ma"), dia(2027, 6, 10));
    expect(s.tipo).toBe("antes");
    if (s.tipo === "antes") expect(s.dias).toBe(175);
  });

  it("defeso de até 90 dias: prazo até o último dia do defeso", () => {
    const s = situacaoDoPrazo(d("camarao-ap-pa-pi"), dia(2026, 12, 17));
    expect(formatarData(s.prazo.fim)).toBe("15/02/2027");
  });

  it("meses do defeso que vira o ano", () => {
    expect(mesesDoDefeso(d("piracema-ma"))).toEqual([12, 1, 2, 3]);
  });
});

describe("pedidos de aviso e orçamento", () => {
  it("sem autorização não inscreve", () => {
    expect(
      validarAlerta({
        estado: "MA",
        cidade: "Raposa",
        canal: "whatsapp",
        contato: "98999991234",
        assuntos: ["prazo"],
      }).ok,
    ).toBe(false);
  });
  it("com autorização inscreve e limpa o número", () => {
    const r = validarAlerta({
      autorizo: true,
      estado: "MA",
      cidade: "Raposa",
      canal: "whatsapp",
      contato: "(98) 99999-1234",
      assuntos: ["prazo"],
    });
    expect(r.ok && r.valor.contato).toBe("98999991234");
  });
  it("orçamento pede contato", () => {
    expect(validarOrcamento({ empresa: "X", nome: "Ana" }).ok).toBe(false);
  });
});
