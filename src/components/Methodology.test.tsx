import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Methodology from "./Methodology";

describe("seção de metodologia", () => {
  it("apresenta as etapas de uso e análise do Seed", () => {
    render(<Methodology />);

    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).length).toBeGreaterThan(1);
  });
});
