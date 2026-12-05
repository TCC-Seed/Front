import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AvisoNovaVersao from "./AvisoNovaVersao";

const registro = vi.hoisted(() => ({
  haNovaVersao: false,
  atualizar: vi.fn<(recarregar?: boolean) => Promise<void>>(),
}));

vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({
    needRefresh: [registro.haNovaVersao, vi.fn<(valor: boolean) => void>()],
    offlineReady: [false, vi.fn<(valor: boolean) => void>()],
    updateServiceWorker: registro.atualizar,
  }),
}));

beforeEach(() => {
  registro.haNovaVersao = false;
  registro.atualizar.mockReset().mockResolvedValue(undefined);
});

describe("aviso de nova versão (RF-30)", () => {
  it("não aparece quando não há versão nova", () => {
    render(<AvisoNovaVersao />);
    expect(screen.queryByText("Nova versão do Seed")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Atualizar" })).not.toBeInTheDocument();
  });

  it("aparece com o botão Atualizar quando há versão nova", () => {
    registro.haNovaVersao = true;
    render(<AvisoNovaVersao />);
    const aviso = screen.getByRole("region", { name: "Nova versão do Seed" });
    expect(aviso).toHaveTextContent("Nova versão do Seed");
    expect(screen.getByRole("button", { name: "Atualizar" })).toBeInTheDocument();
  });

  it("Atualizar troca para a versão nova e recarrega", async () => {
    registro.haNovaVersao = true;
    render(<AvisoNovaVersao />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Atualizar" }));
    expect(registro.atualizar).toHaveBeenCalledTimes(1);
    expect(registro.atualizar).toHaveBeenCalledWith(true);
  });
});
