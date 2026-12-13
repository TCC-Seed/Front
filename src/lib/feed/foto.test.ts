import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErroDaFoto, medidasReduzidas, reduzirFoto } from "./foto";

describe("medidasReduzidas", () => {
  it("limita o lado maior a 1080 px e mantém a proporção", () => {
    expect(medidasReduzidas(4032, 3024)).toEqual({ largura: 1080, altura: 810 });
    expect(medidasReduzidas(3000, 4000)).toEqual({ largura: 810, altura: 1080 });
  });

  it("não aumenta foto pequena", () => {
    expect(medidasReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 });
  });
});

describe("reduzirFoto", () => {
  it("recusa arquivo que não é imagem", async () => {
    await expect(reduzirFoto(new Blob(["x"], { type: "application/pdf" }))).rejects.toThrow(
      new ErroDaFoto("Escolha uma imagem."),
    );
  });

  const JPEG = new Blob(["jpeg"], { type: "image/jpeg" });
  let decodificar: () => Promise<void>;
  let contexto: {
    fillStyle: string;
    fillRect: ReturnType<typeof vi.fn>;
    drawImage: ReturnType<typeof vi.fn>;
  } | null;
  let resultado: Blob | null;
  let tela: {
    width: number;
    height: number;
    getContext: () => unknown;
    toBlob: ReturnType<typeof vi.fn>;
  };
  const revogar = vi.fn<(endereco: string) => void>();

  beforeEach(() => {
    decodificar = () => Promise.resolve();
    contexto = {
      fillStyle: "",
      fillRect: vi.fn<(x: number, y: number, l: number, a: number) => void>(),
      drawImage: vi.fn<(...argumentos: unknown[]) => void>(),
    };
    resultado = JPEG;
    tela = {
      width: 0,
      height: 0,
      getContext: () => contexto,
      toBlob: vi.fn<(pronto: (blob: Blob | null) => void, tipo: string, qualidade: number) => void>(
        (pronto) => pronto(resultado),
      ),
    };
    class ImagemFalsa {
      naturalWidth = 4032;
      naturalHeight = 3024;
      src = "";
      decode() {
        return decodificar();
      }
    }
    vi.stubGlobal("Image", ImagemFalsa);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:foto");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(revogar);
    const criarOriginal = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((nome: string) =>
      nome === "canvas" ? (tela as unknown as HTMLCanvasElement) : criarOriginal(nome),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    revogar.mockReset();
  });

  it("reduz para 1080 px em JPEG sobre fundo branco e libera o endereço", async () => {
    await expect(reduzirFoto(new Blob(["x"], { type: "image/png" }))).resolves.toBe(JPEG);
    expect(tela.width).toBe(1080);
    expect(tela.height).toBe(810);
    expect(contexto?.fillStyle).toBe("#ffffff");
    expect(contexto?.fillRect).toHaveBeenCalledWith(0, 0, 1080, 810);
    expect(contexto?.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1080, 810);
    expect(tela.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.8);
    expect(revogar).toHaveBeenCalledWith("blob:foto");
  });

  it("avisa quando a foto não abre", async () => {
    decodificar = () => Promise.reject(new Error("corrompida"));
    await expect(reduzirFoto(new Blob(["x"], { type: "image/heic" }))).rejects.toThrow(
      new ErroDaFoto("Não foi possível abrir essa foto. Escolha outra."),
    );
    expect(revogar).toHaveBeenCalledWith("blob:foto");
  });

  it("avisa quando o navegador não prepara a foto", async () => {
    contexto = null;
    await expect(reduzirFoto(new Blob(["x"], { type: "image/png" }))).rejects.toThrow(
      new ErroDaFoto("Não foi possível preparar a foto. Tente de novo."),
    );
  });

  it("avisa quando o JPEG não sai", async () => {
    resultado = null;
    await expect(reduzirFoto(new Blob(["x"], { type: "image/png" }))).rejects.toThrow(
      new ErroDaFoto("Não foi possível preparar a foto. Tente de novo."),
    );
  });
});
