import { NavLink } from "react-router";
import type { TipoUsuario } from "@/lib/api/tipos";
import { abasDoPapel } from "@/lib/navegacao/telas";

type Props = {
  papel: TipoUsuario;
};

const ICONE_COMUM = "grid size-11 place-items-center rounded-full";
const ICONE_EM_DESTAQUE =
  "grid size-14 place-items-center rounded-full border-4 bg-white text-menta-escuro";

export default function BarraInferior({ papel }: Props) {
  return (
    <nav
      aria-label="Navegação do app"
      className="sticky bottom-0 z-10 bg-[linear-gradient(to_bottom,white_1.75rem,var(--color-menta)_1.75rem)] pb-[env(safe-area-inset-bottom)] text-tinta"
    >
      <ul className="mx-auto grid max-w-(--breakpoint-sm) auto-cols-fr grid-flow-col">
        {abasDoPapel(papel).map(({ endereco, rotulo, icone: Icone, destaque }) => (
          <li key={endereco}>
            <NavLink
              to={endereco}
              className="group flex flex-col items-center text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-tinta"
            >
              <span className="h-7 leading-7 group-aria-[current=page]:font-semibold group-aria-[current=page]:text-menta-escuro">
                {rotulo}
              </span>
              <span className="grid h-16 place-items-center">
                {destaque ? (
                  <span
                    className={`${ICONE_EM_DESTAQUE} border-white group-aria-[current=page]:border-menta-escuro`}
                  >
                    <Icone aria-hidden className="size-8" fill="currentColor" stroke="white" />
                  </span>
                ) : (
                  <span className={`${ICONE_COMUM} group-aria-[current=page]:bg-white/80`}>
                    <Icone aria-hidden className="size-7" strokeWidth={2.25} />
                  </span>
                )}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
