import { RefreshCw } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";

const TITULO = "Nova versão do Seed";

export default function AvisoNovaVersao() {
  const {
    needRefresh: [haNovaVersao],
    updateServiceWorker,
  } = useRegisterSW();

  if (!haNovaVersao) return null;
  return (
    <section
      aria-label={TITULO}
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+6.5rem)] z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 font-texto text-tinta shadow-xl ring-1 ring-tinta/10"
    >
      <p className="font-semibold">{TITULO}</p>
      <button
        type="button"
        onClick={() => void updateServiceWorker(true)}
        className="flex min-h-11 items-center gap-1.5 rounded-full bg-menta px-4 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <RefreshCw aria-hidden className="size-4" />
        Atualizar
      </button>
    </section>
  );
}
