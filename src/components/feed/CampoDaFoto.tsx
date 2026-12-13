import { ImagePlus, Trash2 } from "lucide-react";
import { useId } from "react";

type Props = {
  previa: string | null;
  erro?: string;
  preparando: boolean;
  aoEscolher: (arquivo: File) => void;
  aoRemover: () => void;
};

const CLASSES_DO_BOTAO =
  "flex min-h-11 items-center gap-2 rounded-full border-2 border-tinta px-5 font-semibold";

export default function CampoDaFoto({ previa, erro, preparando, aoEscolher, aoRemover }: Props) {
  const idDoErro = useId();
  const rotulo = preparando ? "Preparando a foto…" : previa ? "Trocar foto" : "Adicionar foto";
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-semibold text-gray-700">Foto (opcional)</legend>
      {previa && (
        <img
          src={previa}
          alt="Prévia da foto"
          className="max-h-72 w-full rounded-xl object-cover ring-1 ring-tinta/10"
        />
      )}
      <div className="flex flex-wrap gap-3">
        <label
          className={`${CLASSES_DO_BOTAO} cursor-pointer has-[:disabled]:opacity-60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tinta`}
        >
          <ImagePlus aria-hidden="true" className="size-5" />
          {rotulo}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={preparando}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? idDoErro : undefined}
            onChange={(evento) => {
              const arquivo = evento.target.files?.[0];
              evento.target.value = "";
              if (arquivo) aoEscolher(arquivo);
            }}
          />
        </label>
        {previa && !preparando && (
          <button
            type="button"
            onClick={aoRemover}
            className={`${CLASSES_DO_BOTAO} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta`}
          >
            <Trash2 aria-hidden="true" className="size-5" />
            Remover foto
          </button>
        )}
      </div>
      {erro && (
        <p id={idDoErro} role="alert" className="font-semibold text-red-700">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
