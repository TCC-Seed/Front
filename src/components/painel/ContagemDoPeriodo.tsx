type Props = {
  registros: number;
  estudantes: number;
};

export default function ContagemDoPeriodo({ registros, estudantes }: Props) {
  const itens = [
    { rotulo: "Registros", valor: registros },
    { rotulo: "Estudantes", valor: estudantes },
  ];
  return (
    <ul aria-label="Resumo do período" className="grid grid-cols-2 gap-3">
      {itens.map(({ rotulo, valor }) => (
        <li key={rotulo} className="flex flex-col rounded-2xl bg-menta/20 px-4 py-3">
          <span className="font-titulo text-3xl font-bold">{valor.toLocaleString("pt-BR")}</span>
          <span className="text-sm">{rotulo}</span>
        </li>
      ))}
    </ul>
  );
}
