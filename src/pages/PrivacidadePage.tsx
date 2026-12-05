import { ChevronLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import AvisoDePrivacidade from "@/components/privacidade/AvisoDePrivacidade";

export default function PrivacidadePage() {
  const navegar = useNavigate();
  const { key } = useLocation();
  const temTelaAnterior = key !== "default";

  return (
    <div className="min-h-dvh bg-white font-texto text-tinta">
      <div className="mx-auto w-full max-w-2xl px-6 pt-[env(safe-area-inset-top)] pb-12">
        <button
          type="button"
          onClick={() => (temTelaAnterior ? navegar(-1) : navegar("/", { replace: true }))}
          className="-ml-2 mt-3 flex min-h-11 w-fit items-center gap-1 rounded-full pr-3 pl-1 font-semibold focus-visible:outline-2 focus-visible:outline-tinta"
        >
          <ChevronLeft aria-hidden className="size-5" />
          Voltar
        </button>
        <main className="mt-4">
          <AvisoDePrivacidade />
        </main>
      </div>
    </div>
  );
}
