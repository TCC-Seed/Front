import { Annoyed, Frown, Laugh, Meh, Smile, type LucideIcon } from "lucide-react";
import type { Nota } from "@/lib/registro/tipos";

export const ICONES_DAS_NOTAS: Readonly<Record<Nota, LucideIcon>> = {
  1: Frown,
  2: Annoyed,
  3: Meh,
  4: Smile,
  5: Laugh,
};
