import type { Metadata } from "next";
import { Cardapio } from "@/componentes/cardapio";

export const metadata: Metadata = { title: "Cardápio" };

export default function Pagina() {
  return <Cardapio />;
}
