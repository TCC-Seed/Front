import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Stats from "./Stats";

describe("seção de dados da landing", () => {
  it("apresenta as referências e números que contextualizam o projeto", () => {
    render(<Stats />);

    expect(screen.getByText("73%")).toBeInTheDocument();
    expect(screen.getByText("1 em 4")).toBeInTheDocument();
    expect(screen.getByText("IBGE, 2021")).toBeInTheDocument();
  });
});
