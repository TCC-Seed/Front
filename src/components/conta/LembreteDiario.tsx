import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BellRing } from "lucide-react";
import { useId } from "react";
import { salvarPerfil } from "@/lib/api/conta";
import { ErroDeRede } from "@/lib/api/erros";
import { chaveDoPerfil, usePerfil } from "@/lib/conta/usePerfil";

export default function LembreteDiario() {
  const idDoRotulo = useId();
  const idDaDescricao = useId();
  const clienteDeConsultas = useQueryClient();
  const perfil = usePerfil("ESTUDANTE");
  const troca = useMutation({
    mutationFn: (lembreteDiario: boolean) => salvarPerfil("ESTUDANTE", { lembreteDiario }),
    onSuccess: (atualizado) => {
      clienteDeConsultas.setQueryData(chaveDoPerfil("ESTUDANTE"), atualizado);
    },
  });
  const ligado = troca.isPending ? troca.variables : perfil.data?.lembreteDiario !== false;
  const indisponivel = !perfil.isSuccess || troca.isPending;

  return (
    <li className="flex flex-col gap-1 py-2">
      <div className="flex min-h-14 items-center gap-3 px-2">
        <BellRing aria-hidden className="size-6 shrink-0" />
        <div className="flex flex-1 flex-col">
          <span id={idDoRotulo} className="text-lg font-semibold">
            Lembrete diário por e-mail
          </span>
          <span id={idDaDescricao} className="text-sm text-tinta/80">
            Ao meio-dia, se você ainda não fez o registro do dia.
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={ligado}
          aria-labelledby={idDoRotulo}
          aria-describedby={idDaDescricao}
          disabled={indisponivel}
          onClick={() => troca.mutate(!ligado)}
          className={`relative h-8 w-14 shrink-0 rounded-full border-2 border-tinta transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-60 ${ligado ? "bg-menta" : "bg-white"}`}
        >
          <span
            aria-hidden
            className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-tinta transition-transform ${ligado ? "translate-x-6" : ""}`}
          />
        </button>
      </div>
      {troca.isError && (
        <p role="alert" className="px-2 text-sm text-red-700">
          {troca.error instanceof ErroDeRede
            ? "Sem conexão. Conecte-se para mudar o lembrete."
            : "Não foi possível mudar agora. Tente de novo."}
        </p>
      )}
    </li>
  );
}
