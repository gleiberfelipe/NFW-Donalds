"use client";

import { ChefHat, ChevronLeft, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { dinheiro, loja, type Produto } from "@/lib/tipos";
import { useLoja } from "./loja";
import { foto, Logo, Quantidade } from "./pecas";

export function PaginaDoProduto({ produto }: { produto: Produto }) {
  const { quantidade: naSacola, abrirSacola, adicionar } = useLoja();
  const [quantidade, setQuantidade] = useState(1);
  const [retirados, setRetirados] = useState<string[]>([]);
  return (
    <main className="product">
      <div className="hero">
        <img src={foto(produto.id)} alt={produto.nome} />
        <Link className="round" aria-label="Voltar ao cardápio" href="/cardapio"><ChevronLeft /></Link>
        <button className="round" aria-label={`Abrir sacola, ${naSacola} itens`} onClick={abrirSacola}>
          <ShoppingBasket />{naSacola > 0 && <b>{naSacola}</b>}
        </button>
      </div>
      <div className="panel">
        <p className="from"><Logo /> {loja.nome}</p>
        <h1>{produto.nome}</h1>
        <div className="price">
          <strong>{dinheiro(produto.preco)}</strong>
          <Quantidade valor={quantidade} nome={produto.nome} mudar={setQuantidade} />
        </div>
        <h2>Sobre</h2>
        <p className="muted">{produto.descricao}</p>
        {produto.ingredientes.length > 0 && (
          <fieldset>
            <legend><ChefHat aria-hidden="true" /> Do seu jeito</legend>
            <p className="muted">Desmarque o que você não quer.</p>
            {produto.ingredientes.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={!retirados.includes(item)}
                  // Mantém a ordem do cardápio, para duas escolhas iguais virarem uma linha só na sacola.
                  onChange={() => setRetirados(produto.ingredientes.filter((i) => (i === item) !== retirados.includes(i)))}
                />
                <span>{item}</span>
              </label>
            ))}
          </fieldset>
        )}
        <button className="btn yellow add" onClick={() => adicionar([{ id: produto.id, quantidade, retirados }])}>
          Adicionar à sacola <span>{dinheiro(produto.preco * quantidade)}</span>
        </button>
      </div>
    </main>
  );
}
