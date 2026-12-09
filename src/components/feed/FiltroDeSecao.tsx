import CampoDeSelecao from "@/components/formulario/CampoDeSelecao";
import { SECOES } from "@/lib/registro/secoes";

type Props = { valor: string | null; aoEscolher: (secao: string | null) => void };

export default function FiltroDeSecao({ valor, aoEscolher }: Props) {
  return (
    <CampoDeSelecao
      rotulo="Seção"
      name="secao"
      value={valor ?? ""}
      onChange={(evento) => aoEscolher(evento.target.value === "" ? null : evento.target.value)}
    >
      <option value="">Todas</option>
      {SECOES.map(({ campo, rotulo }) => (
        <option key={campo} value={rotulo}>
          {rotulo}
        </option>
      ))}
    </CampoDeSelecao>
  );
}
