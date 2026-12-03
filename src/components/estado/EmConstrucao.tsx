type Props = {
  titulo: string;
  historia?: string;
};

export default function EmConstrucao({ titulo, historia }: Props) {
  return (
    <main className="min-h-dvh bg-white p-6 text-neutral-900">
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <p className="mt-2">
        {historia ? `Em construção — chega com a ${historia}.` : "Em construção."}
      </p>
    </main>
  );
}
