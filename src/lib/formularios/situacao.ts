import { formatarDiaEMes } from "@/lib/datas/brasilia";

type ComPrazo = {
  prazo?: string | null;
  encerradoEm?: string | null;
  aceitaRespostas?: boolean;
};

export function aceitaRespostas({ aceitaRespostas: aceita }: ComPrazo): boolean {
  return aceita !== false;
}

export function situacaoDoPrazo(formulario: ComPrazo): string | null {
  const { prazo, encerradoEm } = formulario;
  if (encerradoEm) return `Encerrado em ${formatarDiaEMes(encerradoEm.slice(0, 10))}`;
  if (!aceitaRespostas(formulario)) {
    return prazo ? `Prazo encerrado em ${formatarDiaEMes(prazo)}` : null;
  }
  return prazo ? `Aceita respostas até ${formatarDiaEMes(prazo)}` : null;
}

export function erroDoPrazo(prazo: string, hoje: string, salvo: string): string | undefined {
  if (prazo === "" || prazo === salvo || prazo >= hoje) return undefined;
  return "Escolha hoje ou uma data futura.";
}
