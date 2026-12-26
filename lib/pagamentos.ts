import "server-only";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import Stripe from "stripe";
import { guardarCobranca, marcarPago, type PedidoCompleto } from "./pedidos";
import { loja, semItens, type Meio } from "./tipos";

/*
 * Só modo de teste. A loja é fictícia e o site é público, então uma chave de
 * produção colada por engano cobraria pessoas de verdade. O app recusa essas chaves.
 */

export function stripe() {
  const segredo = process.env.STRIPE_SECRET_KEY ?? "";
  return /^(sk|rk)_test_/.test(segredo) ? new Stripe(segredo, { httpClient: Stripe.createFetchHttpClient(), timeout: 10_000, maxNetworkRetries: 1 }) : null;
}

let tokenConferido: { token: string; teste: boolean } | null = null;

/** O token da conta de teste também começa com APP_USR, então é preciso perguntar de quem ele é. */
export async function mercadoPago() {
  const token = process.env.MP_ACCESS_TOKEN ?? "";
  if (!token) return null;
  if (tokenConferido?.token !== token) {
    let teste = token.startsWith("TEST-");
    if (!teste) {
      const resposta = await fetch("https://api.mercadopago.com/users/me", {
        headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(8000),
      });
      if (!resposta.ok) throw new Error(`Mercado Pago recusou o token (${resposta.status})`);
      const conta = (await resposta.json()) as { tags?: string[] };
      teste = conta.tags?.includes("test_user") ?? false;
      if (!teste) console.error("MP_ACCESS_TOKEN não é de uma conta de teste: Mercado Pago desligado.");
    }
    tokenConferido = { token, teste };
  }
  return tokenConferido.teste ? new MercadoPagoConfig({ accessToken: token, options: { timeout: 10_000 } }) : null;
}

export async function meiosDisponiveis(): Promise<Meio[]> {
  const mp = await mercadoPago().catch((erro) => (console.error(erro), null));
  return [...(stripe() ? ["stripe" as const] : []), ...(mp ? ["mercadopago" as const] : [])];
}

/** Cria a cobrança e devolve o endereço do checkout, ou null se o meio estiver desligado. */
export async function criarCobranca(pedido: PedidoCompleto, meio: Meio, site: string): Promise<string | null> {
  const https = site.startsWith("https://");
  const volta = `${site}/pedidos?volta=${pedido.id}`;
  const desistiu = `${site}/pagamento/${pedido.id}?volta=1`;

  if (meio === "stripe") {
    const api = stripe();
    if (!api) return null;
    const sessao = await api.checkout.sessions.create({
      mode: "payment",
      locale: "pt-BR",
      client_reference_id: pedido.id,
      success_url: volta,
      cancel_url: desistiu,
      line_items: pedido.itens.map((i) => ({
        quantity: i.quantidade,
        price_data: {
          currency: "brl",
          unit_amount: i.preco,
          product_data: {
            name: i.nome,
            ...(i.retirados.length > 0 && { description: semItens(i.retirados) }),
            ...(https && { images: [`${site}/img/${i.id}.webp`] }),
          },
        },
      })),
    });
    await guardarCobranca(pedido.id, meio, sessao.id);
    return sessao.url;
  }

  const api = await mercadoPago();
  if (!api) return null;
  const preferencia = await new Preference(api).create({
    body: {
      external_reference: pedido.id,
      statement_descriptor: "FSWBURGER",
      items: pedido.itens.map((i) => ({
        id: i.id,
        title: i.nome,
        description: semItens(i.retirados) || loja.nome,
        quantity: i.quantidade,
        unit_price: i.preco / 100,
        currency_id: "BRL",
        ...(https && { picture_url: `${site}/img/${i.id}.webp` }),
      })),
      back_urls: { success: volta, pending: volta, failure: desistiu },
      // O Mercado Pago só aceita volta automática e avisos em endereços https.
      ...(https && { auto_return: "approved", notification_url: `${site}/api/webhooks/mercadopago?source_news=webhooks` }),
    },
  });
  await guardarCobranca(pedido.id, meio, preferencia.id!);
  const teste = process.env.MP_ACCESS_TOKEN!.startsWith("TEST-");
  return (teste ? preferencia.sandbox_init_point : preferencia.init_point) ?? null;
}

export async function confirmarStripe(sessao: Stripe.Checkout.Session) {
  if (sessao.livemode || sessao.payment_status !== "paid" || sessao.currency !== "brl" || !sessao.client_reference_id) return;
  await marcarPago(sessao.client_reference_id, "stripe", sessao.amount_total ?? 0);
}

type PagamentoMp = { status?: string; external_reference?: string; currency_id?: string; transaction_amount?: number };
export async function confirmarMercadoPago(pagamento: PagamentoMp) {
  if (pagamento.status !== "approved" || pagamento.currency_id !== "BRL" || !pagamento.external_reference) return;
  await marcarPago(pagamento.external_reference, "mercadopago", Math.round((pagamento.transaction_amount ?? 0) * 100));
}

/**
 * Pergunta aos meios de pagamento se um pedido em aberto já foi pago. Cobre a volta
 * do cliente antes do aviso (webhook) e os avisos que se perdem.
 */
export async function conferirPagamento(pedido: PedidoCompleto) {
  if (pedido.pagoEm) return;
  const consultas: Promise<unknown>[] = [];
  const api = stripe();
  if (api && pedido.sessaoStripe) consultas.push(api.checkout.sessions.retrieve(pedido.sessaoStripe).then(confirmarStripe));
  if (pedido.preferenciaMp) {
    consultas.push(
      mercadoPago().then(async (mp) => {
        if (!mp) return;
        const { results = [] } = await new Payment(mp).search({ options: { external_reference: pedido.id } });
        for (const pagamento of results) await confirmarMercadoPago(pagamento);
      }),
    );
  }
  for (const r of await Promise.allSettled(consultas)) if (r.status === "rejected") console.error("Falha ao conferir pagamento:", r.reason);
}
