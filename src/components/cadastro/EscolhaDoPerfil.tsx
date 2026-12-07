import { GraduationCap, School } from "lucide-react";
import { Link } from "react-router";

const OPCOES = [
  {
    perfil: "estudante",
    titulo: "Sou estudante",
    descricao: "Registre o seu dia a dia e acompanhe o seu bem-estar.",
    Icone: GraduationCap,
  },
  {
    perfil: "funcionario",
    titulo: "Trabalho na IES",
    descricao: "Acompanhe os estudantes da sua instituição, sem identificá-los.",
    Icone: School,
  },
] as const;

export default function EscolhaDoPerfil() {
  return (
    <ul className="mt-8 flex flex-col gap-4">
      {OPCOES.map(({ perfil, titulo, descricao, Icone }) => (
        <li key={perfil}>
          <Link
            to={`/cadastro?perfil=${perfil}`}
            className="flex min-h-20 items-center gap-4 rounded-2xl border-2 border-tinta bg-white px-5 py-4 shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
          >
            <Icone aria-hidden className="size-8 shrink-0" />
            <span className="flex flex-col">
              <span className="font-titulo text-xl font-bold">{titulo}</span>
              <span className="text-sm text-gray-700">{descricao}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
