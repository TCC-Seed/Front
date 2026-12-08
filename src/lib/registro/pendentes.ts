import { SECOES } from "./secoes";
import type { Notas, Pendente } from "./tipos";
import { notasDoRegistro } from "./validacao";

export const EVENTO_DOS_PENDENTES = "seed:registro-pendente";

const PREFIXO_DA_CHAVE = "seed:registro-pendente:";
const FORMATO_DA_DATA = /^\d{4}-\d{2}-\d{2}$/;

type Guardados = Record<string, { notas: Notas; anotacao: string }>;

export function chaveDosPendentes(username: string) {
  return PREFIXO_DA_CHAVE + username;
}

function ehNota(valor: unknown) {
  return Number.isInteger(valor) && (valor as number) >= 1 && (valor as number) <= 5;
}

function ehNotas(valor: unknown): valor is Notas {
  if (typeof valor !== "object" || valor === null) return false;
  const notas = valor as Record<string, unknown>;
  return SECOES.every(
    ({ campo }) => notas[campo] === undefined || notas[campo] === null || ehNota(notas[campo]),
  );
}

function paraPendente(data: string, valor: unknown): Pendente | null {
  if (!FORMATO_DA_DATA.test(data) || typeof valor !== "object" || valor === null) return null;
  const { notas, anotacao } = valor as Record<string, unknown>;
  if (!ehNotas(notas) || typeof anotacao !== "string") return null;
  return { data, notas: notasDoRegistro(notas), anotacao };
}

export function pendentesDoTexto(texto: string | null): Pendente[] {
  if (texto === null) return [];
  try {
    const valor: unknown = JSON.parse(texto);
    if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return [];
    return Object.entries(valor)
      .map(([data, conteudo]) => paraPendente(data, conteudo))
      .filter((item): item is Pendente => item !== null)
      .toSorted((a, b) => a.data.localeCompare(b.data));
  } catch {
    return [];
  }
}

export function lerTextoDosPendentes(username: string): string | null {
  try {
    return localStorage.getItem(chaveDosPendentes(username));
  } catch {
    return null;
  }
}

export function lerPendentes(username: string): Pendente[] {
  return pendentesDoTexto(lerTextoDosPendentes(username));
}

function avisar() {
  window.dispatchEvent(new Event(EVENTO_DOS_PENDENTES));
}

function guardar(username: string, pendentes: Pendente[]): boolean {
  try {
    if (pendentes.length === 0) {
      localStorage.removeItem(chaveDosPendentes(username));
    } else {
      const guardados: Guardados = Object.fromEntries(
        pendentes.map(({ data, notas, anotacao }) => [data, { notas, anotacao }]),
      );
      localStorage.setItem(chaveDosPendentes(username), JSON.stringify(guardados));
    }
    return true;
  } catch {
    return false;
  } finally {
    avisar();
  }
}

export function gravarPendente(username: string, pendente: Pendente): boolean {
  const outros = lerPendentes(username).filter(({ data }) => data !== pendente.data);
  return guardar(username, [...outros, pendente]);
}

export function apagarPendente(username: string, data: string) {
  guardar(
    username,
    lerPendentes(username).filter((item) => item.data !== data),
  );
}

export function renomearPendentes(antigo: string, novo: string) {
  const movidos = lerPendentes(antigo);
  if (movidos.length === 0 || antigo === novo) return;
  const datasMovidas = new Set(movidos.map(({ data }) => data));
  const ficam = lerPendentes(novo).filter(({ data }) => !datasMovidas.has(data));
  if (guardar(novo, [...ficam, ...movidos])) guardar(antigo, []);
}

export function apagarPendentes(username: string) {
  guardar(username, []);
}
