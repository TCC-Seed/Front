import { WifiOff } from "lucide-react";
import { useConectado } from "@/lib/rede/useConectado";

const MENSAGEM = "Sem conexão com a internet";

export default function AvisoSemConexao() {
  const conectado = useConectado();
  if (conectado) return null;
  return (
    <output
      aria-label={MENSAGEM}
      className="flex items-center justify-center gap-2 bg-tinta px-4 pt-[calc(env(safe-area-inset-top)+0.375rem)] pb-1.5 font-texto text-sm font-semibold text-white"
    >
      <WifiOff aria-hidden className="size-4" />
      {MENSAGEM}
    </output>
  );
}
