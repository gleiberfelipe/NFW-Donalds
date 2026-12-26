import { ChevronLeft, ChevronRight } from "lucide-react";
import { dinheiro, semItens, type Item } from "@/lib/tipos";

export const foto = (id: string) => `/img/${id}.webp`;

export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="#d92a1c" />
      <path d="M10 21a14 11 0 0 1 28 0z" fill="#ffb70a" />
      <path d="M9 25.5q3.75 4 7.5 0t7.5 0 7.5 0 7.5 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 32h28v1a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" fill="#ffb70a" />
    </svg>
  );
}

export function Quantidade({ valor, nome, mudar }: { valor: number; nome: string; mudar: (n: number) => void }) {
  return (
    <div className="quantity">
      <button aria-label={`Diminuir ${nome}`} disabled={valor <= 1} onClick={() => mudar(valor - 1)}><ChevronLeft /></button>
      <output>{valor}</output>
      <button className="more" aria-label={`Aumentar ${nome}`} disabled={valor >= 20} onClick={() => mudar(valor + 1)}><ChevronRight /></button>
    </div>
  );
}

export function ItensDoPedido({ itens }: { itens: Item[] }) {
  return (
    <ul className="lines">
      {itens.map((i, n) => (
        <li key={n}>
          <b>{i.quantidade}</b>
          <span>{i.nome}{i.retirados.length > 0 && <small>{semItens(i.retirados)}</small>}</span>
          <span>{dinheiro(i.preco * i.quantidade)}</span>
        </li>
      ))}
    </ul>
  );
}
