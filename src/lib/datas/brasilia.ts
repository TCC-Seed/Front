export function hojeEmBrasilia(agora: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(agora);
  const parte = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((item) => item.type === tipo)?.value ?? "";
  return `${parte("year")}-${parte("month")}-${parte("day")}`;
}

export function formatarDiaEMes(data: string): string {
  const [, mes = "", dia = ""] = data.split("-");
  return `${dia}/${mes}`;
}

const DIA_DA_SEMANA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" });

export function formatarDataLonga(data: string): string {
  const [ano = "", mes = "", dia = ""] = data.split("-");
  const semana = DIA_DA_SEMANA.format(new Date(`${data}T12:00:00Z`));
  const comMaiuscula = semana.charAt(0).toLocaleUpperCase("pt-BR") + semana.slice(1);
  return `${comMaiuscula}, ${dia}/${mes}/${ano}`;
}
