import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));
vi.mock("@/components/AcompanhamentoDefeso", () => ({
  NoticiasCidade: ({ city }: { city: string }) => <p>notícias de {city}</p>,
}));

import { MinhaCidade } from "@/components/MinhaCidade";

describe("Minha cidade (Tarefa 24)", () => {
  it("sem cidade salva, pede para escolher", async () => {
    localStorage.clear();
    render(<MinhaCidade />);
    expect(await screen.findByText("Salve sua cidade")).toBeInTheDocument();
  });

  it("ao voltar, mostra a cidade salva com prazo e entrevista", async () => {
    localStorage.setItem("radar-minha-cidade", JSON.stringify({ estado: "MA", cidade: "Raposa" }));
    render(<MinhaCidade />);
    expect(await screen.findByText(/Minha cidade: Raposa \(MA\)/)).toBeInTheDocument();
    expect(screen.getByText("Entrevista do Seguro-Defeso em Raposa")).toBeInTheDocument();
    expect(screen.getAllByText(/Camarão rosa|Piracema/).length).toBeGreaterThan(0);
    expect(screen.getByText("notícias de Raposa")).toBeInTheDocument();
  });

  it("estado sem período conferido mostra 'a confirmar'", async () => {
    localStorage.setItem("radar-minha-cidade", JSON.stringify({ estado: "SC", cidade: "Laguna" }));
    render(<MinhaCidade />);
    expect(await screen.findByText("a confirmar")).toBeInTheDocument();
  });
});
