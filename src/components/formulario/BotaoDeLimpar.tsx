import { X } from "lucide-react";

export default function BotaoDeLimpar({
  rotulo,
  aoLimpar,
}: {
  rotulo: string;
  aoLimpar: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      onClick={aoLimpar}
      className="flex min-h-11 w-fit shrink-0 items-center gap-1 rounded-full px-3 text-sm font-semibold text-menta-escuro underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
    >
      <X aria-hidden className="size-4" />
      Limpar
    </button>
  );
}
