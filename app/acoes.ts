"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { conferirPagamento, criarCobranca } from "@/lib/pagamentos";
import { gravarPedido, meuPedido } from "@/lib/pedidos";

export async function finalizar(nome: string, consumo: string, sacola: unknown): Promise<{ id: string } | { erro: string }> {
  const limpo = String(nome).trim().slice(0, 40);
  if (!limpo) return { erro: "Digite seu nome para chamarmos no balcão." };
  try {
    const id = await gravarPedido(limpo, consumo === "levar" ? "levar" : "aqui", sacola);
    return id ? { id } : { erro: "O cardápio mudou. Esvazie a sacola e escolha de novo." };
  } catch (erro) {
    console.error(erro);
    return { erro: "Não consegui registrar o pedido. Tente de novo em instantes." };
  }
}

async function enderecoDoSite() {
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function pagar(id: string, _anterior: string, dados: FormData): Promise<string> {
  const meio = dados.get("meio") === "mercadopago" ? "mercadopago" : "stripe";
  let destino: string | null = null;
  try {
    let pedido = await meuPedido(id);
    if (!pedido) return "Não encontrei este pedido neste navegador.";
    // Quem abriu o checkout em outra aba e já pagou não paga duas vezes.
    await conferirPagamento(pedido);
    pedido = (await meuPedido(id))!;
    destino = pedido.pagoEm ? `/pedidos?volta=${id}` : await criarCobranca(pedido, meio, await enderecoDoSite());
  } catch (erro) {
    console.error(erro);
  }
  if (!destino) return "Este meio de pagamento não respondeu. Tente de novo ou escolha o outro.";
  redirect(destino);
}
