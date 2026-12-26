import type { Metadata } from "next";
import { Pedidos } from "@/componentes/pedidos";
import { conferirPagamento } from "@/lib/pagamentos";
import { meusPedidos } from "@/lib/pedidos";

export const metadata: Metadata = { title: "Meus pedidos" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ volta?: string }> }) {
  const { volta } = await searchParams;
  let pedidos = await meusPedidos();
  // Só confere o pedido que acabou de voltar do checkout. Os outros são conferidos ao abrir o pagamento.
  const emAberto = pedidos.find((p) => p.id === volta && !p.pagoEm);
  if (emAberto) {
    await conferirPagamento(emAberto);
    pedidos = await meusPedidos();
  }
  return <Pedidos pedidos={pedidos.map(({ sessaoStripe: _s, preferenciaMp: _p, ...pedido }) => pedido)} volta={volta} agora={Date.now()} />;
}
