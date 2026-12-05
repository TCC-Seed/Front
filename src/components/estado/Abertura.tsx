import SeedLogo from "@/components/ui/SeedLogo";
import Carregando from "./Carregando";
import ErroComTentarDeNovo from "./ErroComTentarDeNovo";

type Props = {
  aoTentarDeNovo?: () => void;
};

export default function Abertura({ aoTentarDeNovo }: Props) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-white p-6 font-texto text-tinta">
      <SeedLogo size={64} />
      {aoTentarDeNovo ? (
        <ErroComTentarDeNovo
          mensagem="Não foi possível falar com o Seed agora."
          aoTentar={aoTentarDeNovo}
        />
      ) : (
        <Carregando />
      )}
    </main>
  );
}
