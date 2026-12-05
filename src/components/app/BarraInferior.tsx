import { NavLink } from "react-router";
import type { TipoUsuario } from "@/lib/api/tipos";
import { abasDoPapel } from "@/lib/navegacao/telas";

type Props = {
  papel: TipoUsuario;
};

const ROTULO =
  "max-w-full truncate px-0.5 text-[0.6875rem] leading-4 group-aria-[current=page]:font-semibold";
const ICONE_EM_DESTAQUE =
  "-mt-7 grid size-14 place-items-center rounded-full border-4 border-menta bg-white text-menta-escuro shadow-md";

export default function BarraInferior({ papel }: Props) {
  return (
    <nav
      aria-label="Navegação do app"
      className="pointer-events-none sticky bottom-0 z-10 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] text-tinta"
    >
      <ul className="pointer-events-auto mx-auto grid max-w-(--breakpoint-sm) auto-cols-fr grid-flow-col gap-1 rounded-[1.75rem] bg-menta p-1.5 shadow-[0_6px_20px_rgb(0_0_0/0.18)]">
        {abasDoPapel(papel).map(({ endereco, rotulo, icone: Icone, destaque }) => (
          <li key={endereco} className="flex">
            <NavLink
              to={endereco}
              className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5 rounded-[1.375rem] py-1.5 focus-visible:outline-2 focus-visible:outline-tinta"
            >
              {destaque ? (
                <span
                  className={`${ICONE_EM_DESTAQUE} group-aria-[current=page]:border-menta-escuro`}
                >
                  <Icone aria-hidden className="size-7" fill="currentColor" stroke="white" />
                </span>
              ) : (
                <span className="grid h-8 w-12 place-items-center rounded-full group-aria-[current=page]:bg-white group-aria-[current=page]:text-menta-escuro">
                  <Icone aria-hidden className="size-6" strokeWidth={2.25} />
                </span>
              )}
              <span className={ROTULO}>{rotulo}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
