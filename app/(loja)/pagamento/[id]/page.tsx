import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ItensDoPedido } from "@/componentes/pecas";
import { FormasDePagamento } from "@/componentes/pagamento";
import { conferirPagamento, meiosDisponiveis } from "@/lib/pagamentos";
import { meuPedido } from "@/lib/pedidos";
import { dinheiro } from "@/lib/tipos";

export const metadata: Metadata = { title: "Pagamento" };

export default async function Pagina({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ volta?: string }> }) {
  const [{ id }, { volta }] = await Promise.all([params, searchParams]);
  let pedido = await meuPedido(id);
  if (!pedido) notFound();
  if (!pedido.pagoEm) {
    await conferirPagamento(pedido);
    pedido = (await meuPedido(id)) ?? notFound();
  }
  if (pedido.pagoEm) redirect(`/pedidos?volta=${id}`);

  return (
    <main className="page payment">
      <header>
        <Link className="round" aria-label="Ir para meus pedidos" href="/pedidos"><ChevronLeft /></Link>
        <h1>Pagamento</h1>
      </header>
      <p className="notice">Loja de demonstração em modo de teste. Nenhum valor é cobrado. Use só os cartões de teste, nunca o seu.</p>
      <section>
        <h2>Pedido {pedido.numero}</h2>
        <ItensDoPedido itens={pedido.itens} />
        <p className="sum"><span>Total</span><strong>{dinheiro(pedido.total)}</strong></p>
      </section>
      <section>
        <h2>Como você quer pagar?</h2>
        <FormasDePagamento id={id} total={pedido.total} meios={await meiosDisponiveis()} voltou={volta === "1"} />
      </section>
    </main>
  );
}
