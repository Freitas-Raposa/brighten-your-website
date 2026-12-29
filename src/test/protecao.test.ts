import { describe, expect, it, vi } from "vitest";
import {
  MAX_BUSCAS_POR_MINUTO,
  buscaGuardada,
  comCabecalhos,
  ipDe,
  lerJsonLimitado,
} from "@/lib/protecao.server";

const pedido = (headers: Record<string, string>, body?: string) =>
  new Request("http://localhost/api/alerta", {
    method: "POST",
    headers,
    ...(body ? { body } : {}),
  });

describe("proteções do servidor", () => {
  it("usa o IP escrito pelo nginx, não o inventado pelo visitante", () => {
    expect(ipDe(pedido({ "x-forwarded-for": "1.1.1.1, 200.10.10.10" }))).toBe(
      "200.10.10.10",
    );
    expect(ipDe(pedido({}))).toBe("local");
  });

  it("recusa envio grande e aceita o pequeno", async () => {
    expect(await lerJsonLimitado(pedido({}, JSON.stringify({ a: 1 })))).toEqual(
      { a: 1 },
    );
    expect(
      await lerJsonLimitado(
        pedido({}, JSON.stringify({ a: "x".repeat(20000) })),
      ),
    ).toBeNull();
    expect(await lerJsonLimitado(pedido({}, "isto não é json"))).toBeNull();
  });

  it("acrescenta os cabeçalhos, também em redirecionamento", () => {
    const r = comCabecalhos(Response.redirect("http://localhost/x", 302));
    expect(r.status).toBe(302);
    expect(r.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });

  it("repete a busca guardada e segura quando há buscas demais", async () => {
    const buscar = vi.fn(async () => ({ unavailable: false }));
    const agora = 1_000_000;
    await buscaGuardada("a", buscar, agora);
    await buscaGuardada("a", buscar, agora);
    expect(buscar).toHaveBeenCalledTimes(1);
    for (let i = 1; i < MAX_BUSCAS_POR_MINUTO; i++)
      await buscaGuardada(`b${i}`, buscar, agora);
    expect(buscaGuardada("outra", buscar, agora)).toBeNull();
    expect(buscaGuardada("outra", buscar, agora + 61_000)).not.toBeNull();
  });

  it("não guarda busca que falhou", async () => {
    const falha = vi.fn(async () => ({ unavailable: true }));
    const depois = 9_000_000;
    await buscaGuardada("ruim", falha, depois);
    await Promise.resolve();
    await buscaGuardada("ruim", falha, depois);
    expect(falha).toHaveBeenCalledTimes(2);
  });
});
