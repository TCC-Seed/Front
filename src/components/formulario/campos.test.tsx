import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import CampoDeSelecao from "./CampoDeSelecao";
import CampoDeSenha from "./CampoDeSenha";
import CampoDeTexto from "./CampoDeTexto";

describe("CampoDeTexto", () => {
  it("liga o rótulo ao campo", () => {
    render(<CampoDeTexto rotulo="Nome" />);
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveAttribute("aria-invalid");
  });

  it("com erro, marca o campo e liga a descrição ao texto do erro (RF-16)", () => {
    render(<CampoDeTexto rotulo="Nome" erro="Informe o nome." />);
    const campo = screen.getByRole("textbox", { name: "Nome" });
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("Informe o nome.");
  });

  it("aceita ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<CampoDeTexto ref={ref} rotulo="Nome" />);
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Nome" }));
  });
});

describe("CampoDeSenha (RF-5)", () => {
  it("começa oculta e o olho mostra e oculta de novo", async () => {
    const usuario = userEvent.setup();
    render(<CampoDeSenha rotulo="Senha" />);
    const campo = screen.getByLabelText("Senha");
    expect(campo).toHaveAttribute("type", "password");

    await usuario.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(campo).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Ocultar senha" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await usuario.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(campo).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Mostrar senha" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("o olho não envia o formulário", async () => {
    const usuario = userEvent.setup();
    let enviado = false;
    render(
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          enviado = true;
        }}
      >
        <CampoDeSenha rotulo="Senha" />
      </form>,
    );
    await usuario.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(enviado).toBe(false);
  });

  it("aceita outro rótulo para o olho", () => {
    render(<CampoDeSenha rotulo="Chave de vínculo" rotuloDoOlho="chave" />);
    expect(screen.getByRole("button", { name: "Mostrar chave" })).toBeInTheDocument();
  });

  it("com erro, marca o campo", () => {
    render(<CampoDeSenha rotulo="Senha" erro="Use no mínimo 8 caracteres." />);
    const campo = screen.getByLabelText("Senha");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("Use no mínimo 8 caracteres.");
  });

  it("aceita ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<CampoDeSenha ref={ref} rotulo="Senha" />);
    expect(ref.current).toBe(screen.getByLabelText("Senha"));
  });
});

describe("CampoDeSelecao", () => {
  it("mostra as opções e liga o rótulo", async () => {
    const usuario = userEvent.setup();
    render(
      <CampoDeSelecao rotulo="País de origem" defaultValue="Brasil">
        <option>Argentina</option>
        <option>Brasil</option>
      </CampoDeSelecao>,
    );
    const campo = screen.getByRole("combobox", { name: "País de origem" });
    expect(campo).toHaveValue("Brasil");
    await usuario.selectOptions(campo, "Argentina");
    expect(campo).toHaveValue("Argentina");
  });

  it("com erro, marca o campo e liga a descrição", () => {
    render(
      <CampoDeSelecao rotulo="IES" erro="Escolha a IES.">
        <option value="">Escolha</option>
      </CampoDeSelecao>,
    );
    const campo = screen.getByRole("combobox", { name: "IES" });
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("Escolha a IES.");
  });
});
