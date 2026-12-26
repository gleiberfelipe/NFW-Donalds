import type Stripe from "stripe";
import { confirmarStripe, stripe } from "@/lib/pagamentos";

export async function POST(pedido: Request) {
  const api = stripe();
  const segredo = process.env.STRIPE_WEBHOOK_SECRET;
  if (!api || !segredo) return new Response("Webhook não configurado", { status: 503 });

  let evento: Stripe.Event;
  try {
    evento = await api.webhooks.constructEventAsync(await pedido.text(), pedido.headers.get("stripe-signature") ?? "", segredo);
  } catch {
    return new Response("Assinatura inválida", { status: 400 });
  }
  if (evento.type === "checkout.session.completed" || evento.type === "checkout.session.async_payment_succeeded") {
    await confirmarStripe(evento.data.object);
  }
  return new Response("ok");
}
