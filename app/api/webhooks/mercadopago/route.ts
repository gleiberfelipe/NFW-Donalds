import { Payment, WebhookSignatureValidator } from "mercadopago";
import { confirmarMercadoPago, mercadoPago } from "@/lib/pagamentos";

export async function POST(pedido: Request) {
  const segredo = process.env.MP_WEBHOOK_SECRET;
  const mp = await mercadoPago();
  if (!mp || !segredo) return new Response("Webhook não configurado", { status: 503 });

  const busca = new URL(pedido.url).searchParams;
  const id = busca.get("data.id");
  try {
    WebhookSignatureValidator.validate({
      xSignature: pedido.headers.get("x-signature"), xRequestId: pedido.headers.get("x-request-id"), dataId: id, secret: segredo,
    });
  } catch {
    return new Response("Assinatura inválida", { status: 401 });
  }
  // O aviso só traz o número do pagamento. O valor e a situação vêm da API.
  if (busca.get("type") === "payment" && id) await confirmarMercadoPago(await new Payment(mp).get({ id }));
  return new Response("ok");
}
