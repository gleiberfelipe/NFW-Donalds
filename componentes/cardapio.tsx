"use client";

import { ChevronLeft, Clock, ReceiptText, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { dinheiro, loja } from "@/lib/tipos";
import { useLoja } from "./loja";
import { foto, Logo } from "./pecas";

export function Cardapio() {
  const { cardapio, quantidade, total, abrirSacola, sacola } = useLoja();
  const [escolhida, setEscolhida] = useState(cardapio[0]?.id);
  const atual = cardapio.find((c) => c.id === escolhida) ?? cardapio[0];
  return (
    <div className="menu">
      <header className="cover" style={{ backgroundImage: `url(${foto("capa")})` }}>
        <Link className="round" aria-label="Voltar ao início" href="/"><ChevronLeft /></Link>
        <Link className="round" aria-label="Meus pedidos" href="/pedidos"><ReceiptText /></Link>
      </header>
      <main className="panel">
        <div className="who">
          <Logo />
          <div><h1>{loja.nome}</h1><p className="muted">{loja.descricao}</p></div>
          <span className="rating"><Star aria-hidden="true" /> 5,0</span>
          <p className="open"><Clock aria-hidden="true" /> Aberto</p>
        </div>
        <nav className="tabs" aria-label="Categorias">
          {cardapio.map((c) => (
            <button
              key={c.id}
              aria-pressed={c === atual}
              onClick={(e) => {
                setEscolhida(c.id);
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
              }}
            >
              {c.nome}
            </button>
          ))}
        </nav>
        <h2>{atual?.nome}</h2>
        <ul className="products" key={atual?.id}>
          {atual?.produtos.map((p) => (
            <li key={p.id}>
              <Link href={`/produto/${p.id}`}>
                <div>
                  <h3>{p.nome}</h3>
                  <p className="muted">{p.descricao}</p>
                  <strong>{dinheiro(p.preco)}</strong>
                </div>
                <img src={foto(p.id)} alt="" />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <aside className="side" aria-label="Sacola">{sacola}</aside>
      {quantidade > 0 && (
        <div className="total-bar">
          <p><span>Total do pedido</span><strong>{dinheiro(total)}</strong> <small>/ {quantidade} {quantidade === 1 ? "item" : "itens"}</small></p>
          <button className="btn yellow" onClick={abrirSacola}>Ver sacola</button>
        </div>
      )}
    </div>
  );
}
