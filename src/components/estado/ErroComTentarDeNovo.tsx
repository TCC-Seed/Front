type Props = {
  mensagem: string;
  aoTentar: () => void;
};

export default function ErroComTentarDeNovo({ mensagem, aoTentar }: Props) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-6 text-center text-tinta">
      <p>{mensagem}</p>
      <button
        type="button"
        onClick={aoTentar}
        className="min-h-11 rounded-full bg-menta px-6 font-semibold text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
      >
        Tentar de novo
      </button>
    </div>
  );
}
