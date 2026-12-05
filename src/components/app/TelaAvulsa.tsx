import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function TelaAvulsa({ children }: Props) {
  return <main className="min-h-dvh bg-white p-6 font-texto text-tinta">{children}</main>;
}
