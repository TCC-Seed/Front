import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { abrirNaConta } from "@/test/conta";

const FAQ = "/app/estudante/faq";

async function abrirPergunta(pergunta: string) {
  const resumo = await screen.findByText(pergunta);
  await userEvent.click(resumo);
  const detalhe = resumo.closest("details");
  if (!detalhe) throw new Error(pergunta);
  expect(detalhe).toHaveAttribute("open");
  return within(detalhe);
}

async function perguntas() {
  const lista = await screen.findByRole("list", { name: "Perguntas" });
  return within(lista)
    .getAllByRole("group")
    .map((detalhe) => detalhe.querySelector("summary")?.textContent);
}

describe("FAQ do estudante (RF-1 a RF-5)", () => {
  it("mostra as sete perguntas, todas fechadas", async () => {
    abrirNaConta(FAQ, "estudante");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Perguntas frequentes" }),
    ).toBeInTheDocument();
    expect(await perguntas()).toHaveLength(7);
    for (const detalhe of screen.getAllByRole("group")) {
      expect(detalhe).not.toHaveAttribute("open");
    }
  });

  it("abre a resposta de privacidade com o mínimo de estudantes", async () => {
    abrirNaConta(FAQ, "estudante");
    const resposta = await abrirPergunta("Quem vê os meus registros?");
    expect(resposta.getByText(/3 ou mais estudantes/)).toBeVisible();
    expect(resposta.getByRole("link", { name: "Ler o aviso de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  it("filtra pela busca, sem diferenciar acentos", async () => {
    abrirNaConta(FAQ, "estudante");
    await userEvent.type(await screen.findByLabelText("Buscar"), "SONO");
    const titulos = await perguntas();
    expect(titulos).toContain("O que cada seção avalia?");
    expect(titulos).not.toContain("O que é o Seed?");
  });

  it("avisa quando nenhuma pergunta fala do termo", async () => {
    abrirNaConta(FAQ, "estudante");
    await userEvent.type(await screen.findByLabelText("Buscar"), " xyzw ");
    expect(await screen.findByText("Nenhuma pergunta com “xyzw”.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Perguntas" })).not.toBeInTheDocument();
  });

  it("leva às telas citadas nas respostas", async () => {
    abrirNaConta(FAQ, "estudante");
    const resposta = await abrirPergunta("Posso apagar um registro ou a minha conta?");
    expect(resposta.getByRole("link", { name: "Ir a Minha conta" })).toHaveAttribute(
      "href",
      "/app/conta",
    );
    const evolucao = await abrirPergunta("Como acompanho a minha evolução?");
    expect(evolucao.getByRole("link", { name: "Ir à Estatística" })).toHaveAttribute(
      "href",
      "/app/estudante/estatistica",
    );
  });
});
