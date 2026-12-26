"use client";

import { CreditCard, HandCoins } from "lucide-react";
import { useActionState, useState } from "react";
import { pagar } from "@/app/acoes";
import { dinheiro, nomeDoMeio, type Meio } from "@/lib/tipos";

const cartoes: Record<Meio, { numero: string; dica: string; mais: string }> = {
  stripe: { numero: "4242 4242 4242 4242", dica: "Qualquer validade futura e qualquer CVC.", mais: "https://docs.stripe.com/testing" },
  mercadopago: {
    numero: "5480 8328 0103 3311",
    dica: "Validade 11/30 e CVV 123. No nome do titular, APRO aprova e OTHE recusa. CPF 123.456.789-09.",
    mais: "https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/test-cards",
  },
};

export function FormasDePagamento({ id, total, meios, voltou }: { id: string; total: number; meios: Meio[]; voltou: boolean }) {
  const [meio, setMeio] = useState<Meio>(meios[0] ?? "stripe");
  const [erro, enviar, enviando] = useActionState(pagar.bind(null, id), "");
  if (meios.length === 0) return <p className="notice">Os pagamentos de teste ainda não foram ligados nesta instalação.</p>;
  const cartao = cartoes[meio];
  return (
    <form action={enviar}>
      <input type="hidden" name="meio" value={meio} />
      <div className="ways">
        {meios.map((m) => (
          <button key={m} type="button" aria-pressed={m === meio} onClick={() => setMeio(m)}>
            {m === "stripe" ? <CreditCard /> : <HandCoins />} {nomeDoMeio[m]}
          </button>
        ))}
      </div>
      <dl className="cartao">
        <dt>Cartão de teste</dt>
        <dd>{cartao.numero}</dd>
        <dd className="muted">{cartao.dica} <a href={cartao.mais} target="_blank" rel="noreferrer">Ver outros</a></dd>
      </dl>
      {erro ? <p className="error" role="alert">{erro}</p>
        : voltou && !enviando && <p className="error" role="status">O pagamento não foi concluído. Você pode tentar de novo.</p>}
      <button className="btn yellow" disabled={enviando}>{enviando ? "Abrindo..." : `Pagar ${dinheiro(total)}`}</button>
    </form>
  );
}
