"use client";

import { Check, ChevronLeft, ReceiptText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { dinheiro, nomeDaSituacao, nomeDoConsumo, nomeDoMeio, situacaoDe, type Pedido } from "@/lib/tipos";
import { Janela, useLoja } from "./loja";
import { ItensDoPedido } from "./pecas";

export function Pedidos({ pedidos, volta, agora: doServidor }: { pedidos: Pedido[]; volta?: string; agora: number }) {
  const router = useRouter();
  const { adicionar } = useLoja();
  const [agora, setAgora] = useState(doServidor);
  const [visto, setVisto] = useState(false);
  const deVolta = pedidos.find((p) => p.id === volta);
  const esperando = deVolta !== undefined && !deVolta.pagoEm;

  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(relogio);
  }, []);
  useEffect(() => {
    if (!esperando) return;
    // O meio de pagamento pode levar alguns segundos para confirmar. Pergunta por um minuto.
    let vezes = 0;
    const consulta = setInterval(() => {
      router.refresh();
      if (++vezes >= 12) clearInterval(consulta);
    }, 5000);
    return () => clearInterval(consulta);
  }, [esperando, router]);

  const fechar = () => {
    setVisto(true);
    router.replace("/pedidos");
  };
  return (
    <main className="page">
      <header>
        <Link className="round" aria-label="Voltar ao cardápio" href="/cardapio"><ChevronLeft /></Link>
        <h1>Meus pedidos</h1>
      </header>
      {esperando && <p className="notice" role="status">Estamos confirmando o pagamento do pedido {deVolta.numero}. Isso costuma levar alguns segundos.</p>}
      {pedidos.length === 0 ? (
        <div className="empty"><ReceiptText aria-hidden="true" /><p>Você ainda não fez pedidos neste navegador.</p><Link className="btn yellow" href="/cardapio">Ver cardápio</Link></div>
      ) : (
        <ul className="orders">
          {pedidos.map((p) => {
            const situacao = situacaoDe(p, agora);
            const etapa = ["confirmado", "preparo", "pronto"].indexOf(situacao);
            return (
              <li key={p.id}>
                <div className="top">
                  <span className={`status ${situacao}`} role="status">{nomeDaSituacao[situacao]}</span>
                  <time dateTime={new Date(p.criadoEm).toISOString()}>
                    {new Date(p.criadoEm).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })}
                  </time>
                </div>
                <div className="ticket">
                  <p><span>Senha</span><strong>{p.numero}</strong></p>
                  <p><span>{nomeDoConsumo[p.consumo]}</span>{p.nome}</p>
                </div>
                {etapa >= 0 && <div className="steps" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i < etapa || situacao === "pronto" ? "full" : i === etapa ? "now" : ""} />)}</div>}
                <ItensDoPedido itens={p.itens} />
                <div className="foot">
                  <div><strong>{dinheiro(p.total)}</strong>{p.pagoCom && <small className="muted"> pago com {nomeDoMeio[p.pagoCom]}</small>}</div>
                  {p.pagoEm
                    ? <button className="link" onClick={() => adicionar(p.itens)}>Pedir de novo</button>
                    : <Link className="btn red" href={`/pagamento/${p.id}`}>Pagar agora</Link>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Janela aberta={!!deVolta?.pagoEm && !visto} fechar={fechar} nome="Pedido efetuado" className="box done">
        <span className="tick"><Check /></span>
        <h2>Pedido efetuado!</h2>
        <p>Sua senha é <strong>{deVolta?.numero}</strong>. Acompanhe o preparo na tela de pedidos.</p>
        <div className="row">
          <Link className="btn plain" href="/cardapio">Pedir mais</Link>
          <button className="btn red" onClick={fechar}>Ver pedidos</button>
        </div>
      </Janela>
    </main>
  );
}
