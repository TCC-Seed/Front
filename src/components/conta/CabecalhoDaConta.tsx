import ComPerfil from "@/components/conta/ComPerfil";
import type { PerfilDo, TipoUsuario } from "@/lib/api/tipos";
import { useIesDoPerfil } from "@/lib/conta/useIesDoPerfil";
import { iniciais } from "@/lib/texto/iniciais";

const NOME_DO_PAPEL: Readonly<Record<TipoUsuario, string>> = {
  ESTUDANTE: "Estudante",
  FUNCIONARIO: "Funcionário",
};

function Identificacao({ tipo, perfil }: { tipo: TipoUsuario; perfil: PerfilDo<TipoUsuario> }) {
  const ies = useIesDoPerfil(perfil.iesId);
  const papelEIes = ies.data ? `${NOME_DO_PAPEL[tipo]} · ${ies.data.nome}` : NOME_DO_PAPEL[tipo];
  return (
    <div className="flex items-center gap-4">
      <span
        aria-hidden
        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-menta font-titulo text-xl font-bold text-tinta"
      >
        {iniciais(perfil.nome)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-titulo text-xl font-bold">{perfil.nome}</p>
        <p className="text-tinta/80">{papelEIes}</p>
      </div>
    </div>
  );
}

export default function CabecalhoDaConta({ tipo }: { tipo: TipoUsuario }) {
  return (
    <ComPerfil tipo={tipo}>{(perfil) => <Identificacao tipo={tipo} perfil={perfil} />}</ComPerfil>
  );
}
