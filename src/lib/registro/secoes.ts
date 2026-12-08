import type { CampoDaSecao } from "./tipos";

export type Secao = {
  campo: CampoDaSecao;
  rotulo: string;
  descricao?: string;
  obrigatoria?: true;
};

export const SECOES = [
  {
    campo: "secaoBemEstar",
    rotulo: "Bem-estar geral",
    descricao:
      "Acompanha a percepção global do estudante sobre sua qualidade de vida, satisfação pessoal, equilíbrio entre as diferentes dimensões do bem-estar e como se sente no momento.",
    obrigatoria: true,
  },
  {
    campo: "secaoAutoconhecimento",
    rotulo: "Autoconhecimento",
    descricao:
      "Acompanha a percepção do estudante sobre si mesmo, suas emoções, autoestima, valores, objetivos pessoais e desenvolvimento individual.",
  },
  {
    campo: "secaoHidratacao",
    rotulo: "Hidratação",
    descricao:
      "Avalia os hábitos de consumo de água e a regularidade da hidratação ao longo do dia.",
  },
  {
    campo: "secaoExercicios",
    rotulo: "Atividade física",
    descricao:
      "Acompanha a frequência de exercícios físicos, a prática de esportes, o sedentarismo e a disposição física.",
  },
  {
    campo: "secaoAlimentacao",
    rotulo: "Alimentação",
    descricao:
      "Avalia os hábitos alimentares, a regularidade das refeições, a qualidade da alimentação e o acesso a alimentos adequados.",
  },
  {
    campo: "secaoAcademia",
    rotulo: "Bem-estar acadêmico",
    descricao:
      "Acompanha a satisfação com o curso, a carga de estudos, o desempenho acadêmico, a motivação e a pressão relacionada à universidade.",
  },
  {
    campo: "secaoMental",
    rotulo: "Saúde mental e emocional",
    descricao:
      "Acompanha o estado emocional do estudante, considerando sentimentos de ansiedade, estresse, tristeza, sobrecarga e equilíbrio emocional, sem finalidade diagnóstica.",
  },
  {
    campo: "secaoSocial",
    rotulo: "Relações sociais",
    descricao:
      "Acompanha a qualidade das relações interpessoais, amizades, rede de apoio, sentimento de pertencimento e possíveis situações de isolamento social.",
  },
  {
    campo: "secaoSono",
    rotulo: "Sono e descanso",
    descricao:
      "Avalia a duração, a qualidade e a regularidade do sono, assim como a sensação de descanso e recuperação.",
  },
  {
    campo: "secaoLazer",
    rotulo: "Lazer e recreação",
    descricao:
      "Acompanha a disponibilidade de tempo livre, a prática de hobbies e a realização de atividades prazerosas.",
  },
  {
    campo: "secaoCultura",
    rotulo: "Cultura e expressão",
    descricao:
      "Acompanha a participação em atividades culturais e artísticas, a liberdade de expressão e o acesso a experiências culturais.",
  },
  {
    campo: "secaoFinanceiro",
    rotulo: "Bem-estar financeiro",
    descricao:
      "Avalia a estabilidade financeira, a capacidade de atender às necessidades básicas, as preocupações econômicas e o impacto das finanças na vida acadêmica.",
  },
  {
    campo: "secaoAmoroso",
    rotulo: "Relacionamento amoroso",
    descricao:
      "Avalia o bem-estar relacionado à vida amorosa, à satisfação afetiva, ao respeito, à segurança emocional e à qualidade dos relacionamentos.",
  },
  {
    campo: "secaoAcess",
    rotulo: "Acessibilidade e inclusão",
    descricao:
      "Identifica barreiras físicas, digitais, pedagógicas e sociais que possam dificultar a participação plena do estudante no ambiente universitário.",
  },
  {
    campo: "secaoTrabalho",
    rotulo: "Bem-estar profissional",
    descricao:
      "Avalia a satisfação com o trabalho ou estágio, a carga de trabalho, as perspectivas profissionais e a conciliação entre trabalho e estudos.",
  },
] as const satisfies readonly Secao[];

export function ehObrigatoria(secao: Secao): boolean {
  return secao.obrigatoria === true;
}
