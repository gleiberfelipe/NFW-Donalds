import type { ReactNode } from "react";
import { Loja } from "@/componentes/loja";
import { lerCardapio } from "@/lib/pedidos";

export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: ReactNode }) {
  return <Loja cardapio={await lerCardapio()}>{children}</Loja>;
}
