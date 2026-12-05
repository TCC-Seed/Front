import { LoaderCircle } from "lucide-react";

type Props = {
  mensagem?: string;
};

export default function Carregando({ mensagem = "Carregando…" }: Props) {
  return (
    <output className="flex items-center justify-center gap-2 py-6 text-tinta">
      <LoaderCircle aria-hidden className="size-5 animate-spin text-menta-escuro" />
      {mensagem}
    </output>
  );
}
