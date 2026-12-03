import { Construction } from "lucide-react";

type Props = {
  titulo: string;
  historia?: string;
};

export default function EmConstrucao({ titulo, historia }: Props) {
  return (
    <section className="flex flex-col items-center gap-3 py-10 text-center">
      <Construction aria-hidden className="size-12 text-menta-escuro" />
      <h1 className="font-titulo text-2xl font-bold">{titulo}</h1>
      <p>{historia ? `Em construção — chega com a ${historia}.` : "Em construção."}</p>
    </section>
  );
}
