import CampoDeSelecao from "@/components/formulario/CampoDeSelecao";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao } from "@/lib/registro/tipos";

type Props = {
  valor: CampoDaSecao;
  aoEscolher: (campo: CampoDaSecao) => void;
};

export default function SeletorDeSecao({ valor, aoEscolher }: Props) {
  return (
    <CampoDeSelecao
      rotulo="Seção"
      name="secao"
      value={valor}
      onChange={(evento) => aoEscolher(evento.target.value as CampoDaSecao)}
    >
      {SECOES.map(({ campo, rotulo }) => (
        <option key={campo} value={campo}>
          {rotulo}
        </option>
      ))}
    </CampoDeSelecao>
  );
}
