export type Tela = {
  caminho: string;
  titulo: string;
  historia: string;
};

export const TELAS_DO_ESTUDANTE: readonly Tela[] = [
  { caminho: "estatistica", titulo: "Estatística", historia: "US8" },
  { caminho: "faq", titulo: "FAQ", historia: "PLUS01" },
  { caminho: "registro", titulo: "Registro diário", historia: "US5/US11" },
  { caminho: "calendario", titulo: "Calendário", historia: "US20" },
  { caminho: "feed", titulo: "Feed", historia: "US24" },
];

export const TELAS_DO_FUNCIONARIO: readonly Tela[] = [
  { caminho: "painel", titulo: "Painel", historia: "US6" },
  { caminho: "formularios", titulo: "Formulários", historia: "US9/US10" },
  { caminho: "feed", titulo: "Feed", historia: "US21–US23" },
  { caminho: "eventos", titulo: "Eventos", historia: "US17–US19" },
];

export const TELA_DA_CONTA: Tela = {
  caminho: "conta",
  titulo: "Minha conta",
  historia: "US3/US4/US13",
};
