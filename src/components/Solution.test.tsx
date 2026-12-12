import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Solution from "./Solution";

describe("seção de solução", () => {
  it("lista recursos do Seed para apoiar estudantes e instituições", () => {
    render(<Solution />);

    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).length).toBeGreaterThan(1);
  });
});
