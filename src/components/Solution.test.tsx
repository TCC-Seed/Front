import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Solution from "./Solution";

describe("seção de solução", () => {
  it("lista recursos do Seed para apoiar estudantes e instituições", () => {
    render(<Solution />);

    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).length).toBeGreaterThan(1);
  });

  it("realça um recurso enquanto o ponteiro está sobre o cartão", () => {
    render(<Solution />);
    const titulo = screen.getAllByRole("heading", { level: 3 })[0];
    const cartao = titulo.parentElement;

    expect(cartao).not.toBeNull();
    fireEvent.mouseEnter(cartao!);
    expect(cartao).toHaveStyle({
      borderColor: "rgba(74,222,128,0.25)",
      background: "rgba(74,222,128,0.03)",
    });
    fireEvent.mouseLeave(cartao!);
    expect(cartao).toHaveStyle({ borderColor: "rgb(42, 53, 64)", background: "rgb(13, 17, 23)" });
  });
});
