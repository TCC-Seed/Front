import { useEffect, useRef, useState } from "react";

export function useFocoNoErro<T extends HTMLElement>() {
  const recipiente = useRef<T>(null);
  const [pedido, setPedido] = useState(0);

  useEffect(() => {
    if (pedido === 0) return;
    recipiente.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [pedido]);

  return { recipiente, focarNoErro: () => setPedido((atual) => atual + 1) };
}
