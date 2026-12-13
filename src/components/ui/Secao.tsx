import type { ReactNode } from "react";
import FadeIn from "./FadeIn";

type Props = {
  id?: string;
  rotulo: string;
  titulo: ReactNode;
  texto?: string;
  fundo?: "branco" | "menta";
  centralizado?: boolean;
  children?: ReactNode;
};

export default function Secao({
  id,
  rotulo,
  titulo,
  texto,
  fundo = "branco",
  centralizado = false,
  children,
}: Props) {
  return (
    <section
      id={id}
      className={`scroll-mt-16 px-6 py-20 md:py-28 ${fundo === "menta" ? "bg-menta/15" : "bg-white"}`}
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <div className={`mb-12 max-w-2xl md:mb-16 ${centralizado ? "mx-auto text-center" : ""}`}>
            <span className="mb-4 block text-sm font-semibold tracking-widest text-menta-escuro uppercase">
              {rotulo}
            </span>
            <h2 className="mb-5 font-titulo text-3xl leading-tight font-bold text-tinta md:text-5xl">
              {titulo}
            </h2>
            {texto && <p className="text-lg leading-relaxed text-tinta/80">{texto}</p>}
          </div>
        </FadeIn>
        {children}
      </div>
    </section>
  );
}
