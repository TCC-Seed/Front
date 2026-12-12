import {
  CalendarCheck,
  CalendarDays,
  ChartLine,
  ClipboardList,
  House,
  LayoutDashboard,
  Leaf,
  type LucideIcon,
} from "lucide-react";
import type { TipoUsuario } from "@/lib/api/tipos";

export type Tela = {
  caminho: string;
  titulo: string;
  historia: string;
};

export type Aba = Tela & {
  rotulo: string;
  icone: LucideIcon;
  destaque?: boolean;
};

export const TELAS_DO_ESTUDANTE: readonly Aba[] = [
  {
    caminho: "estatistica",
    titulo: "Estatística",
    historia: "US8",
    rotulo: "Estatística",
    icone: ChartLine,
  },
  {
    caminho: "formularios",
    titulo: "Formulários",
    historia: "US9/US10",
    rotulo: "Formulários",
    icone: ClipboardList,
  },
  {
    caminho: "registro",
    titulo: "Registro diário",
    historia: "US5/US11",
    rotulo: "Registro",
    icone: Leaf,
    destaque: true,
  },
  {
    caminho: "calendario",
    titulo: "Calendário",
    historia: "US20",
    rotulo: "Calendário",
    icone: CalendarDays,
  },
  { caminho: "feed", titulo: "Feed", historia: "US24", rotulo: "Feed", icone: House },
];

export const TELAS_DO_FUNCIONARIO: readonly Aba[] = [
  {
    caminho: "painel",
    titulo: "Painel",
    historia: "US6",
    rotulo: "Painel",
    icone: LayoutDashboard,
  },
  {
    caminho: "formularios",
    titulo: "Formulários",
    historia: "US9/US10",
    rotulo: "Formulários",
    icone: ClipboardList,
  },
  { caminho: "feed", titulo: "Feed", historia: "US21–US23", rotulo: "Feed", icone: House },
  {
    caminho: "eventos",
    titulo: "Eventos",
    historia: "US17–US19",
    rotulo: "Eventos",
    icone: CalendarCheck,
  },
];

export const TELA_DA_CONTA: Tela = {
  caminho: "conta",
  titulo: "Minha conta",
  historia: "US3/US4/US13",
};

const AREA_DO_PAPEL: Readonly<Record<TipoUsuario, { base: string; abas: readonly Aba[] }>> = {
  ESTUDANTE: { base: "/app/estudante", abas: TELAS_DO_ESTUDANTE },
  FUNCIONARIO: { base: "/app/funcionario", abas: TELAS_DO_FUNCIONARIO },
};

export function abasDoPapel(papel: TipoUsuario) {
  const { base, abas } = AREA_DO_PAPEL[papel];
  return abas.map((aba) => ({ ...aba, endereco: `${base}/${aba.caminho}` }));
}
