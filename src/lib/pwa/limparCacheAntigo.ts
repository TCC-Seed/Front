const CACHE_DO_SW_ANTIGO = "seed-v1";

export async function limparCacheAntigo() {
  if (typeof caches === "undefined") return;
  try {
    await caches.delete(CACHE_DO_SW_ANTIGO);
  } catch {
    return;
  }
}
