import SeedLogo from "@/components/ui/SeedLogo";

type Props = {
  aoTentarDeNovo?: () => void;
};

export default function Abertura({ aoTentarDeNovo }: Props) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white p-6 text-neutral-900">
      <SeedLogo size={64} />
      {aoTentarDeNovo ? (
        <div role="alert" className="flex flex-col items-center gap-3 text-center">
          <p>Não foi possível falar com o Seed agora.</p>
          <button
            type="button"
            onClick={aoTentarDeNovo}
            className="rounded-full bg-green-600 px-5 py-2 font-medium text-white"
          >
            Tentar de novo
          </button>
        </div>
      ) : (
        <output>Carregando…</output>
      )}
    </main>
  );
}
