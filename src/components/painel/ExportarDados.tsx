import { useMutation } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useRef } from "react";
import { ErroDeRede } from "@/lib/api/erros";
import { baixarExportacao, salvarNoAparelho } from "@/lib/api/exportacao";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para exportar.";
  return "Não foi possível exportar agora. Tente de novo.";
}

export default function ExportarDados() {
  const baixando = useRef(false);
  const exportacao = useMutation({
    mutationFn: () => baixarExportacao(hojeEmBrasilia()),
    onSuccess: salvarNoAparelho,
    onSettled: () => {
      baixando.current = false;
    },
  });

  function exportar() {
    if (baixando.current) return;
    baixando.current = true;
    exportacao.mutate();
  }

  return (
    <section aria-labelledby="exportar-dados" className="flex flex-col gap-2">
      <h2 id="exportar-dados" className="font-titulo text-xl font-bold">
        Exportar dados
      </h2>
      <p className="text-tinta/80">
        Os registros e as respostas da IES em planilhas (CSV, num arquivo ZIP), sem nome nem
        matrícula. Cuide do arquivo: ainda são dados pessoais dos estudantes.
      </p>
      <button
        type="button"
        onClick={exportar}
        disabled={exportacao.isPending}
        className="flex min-h-12 w-fit items-center gap-2 rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
      >
        <Download aria-hidden className="size-5" />
        {exportacao.isPending ? "Preparando o arquivo…" : "Exportar dados (CSV)"}
      </button>
      {exportacao.isSuccess && <output className="font-semibold">Arquivo baixado.</output>}
      {exportacao.isError && (
        <p role="alert" className="font-semibold text-red-700">
          {mensagemDoErro(exportacao.error)}
        </p>
      )}
    </section>
  );
}
