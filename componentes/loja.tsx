"use client";

import { ShoppingBasket, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { finalizar } from "@/app/acoes";
import { conferirSacola } from "@/lib/sacola";
import { chave, dinheiro, nomeDoConsumo, semItens, type Categoria, type Consumo, type Linha, type Produto } from "@/lib/tipos";
import { gravarConsumo, gravarSacola, lerConsumo, lerSacola } from "./guardado";
import { foto, Quantidade } from "./pecas";

type Contexto = {
  cardapio: Categoria[];
  quantidade: number;
  total: number;
  adicionar: (linhas: Linha[]) => void;
  abrirSacola: () => void;
  sacola: ReactNode;
};
const ContextoDaLoja = createContext<Contexto | null>(null);
export const useLoja = () => useContext(ContextoDaLoja)!;

export function Loja({ cardapio, children }: { cardapio: Categoria[]; children: ReactNode }) {
  const router = useRouter();
  const produtos = useMemo(() => new Map(cardapio.flatMap((c) => c.produtos.map((p) => [p.id, p] as const))), [cardapio]);
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [consumo, setConsumo] = useState<Consumo>("aqui");
  const [lido, setLido] = useState(false);
  const [aberta, setAberta] = useState(false);
  const [finalizando, setFinalizando] = useState(false);

  useEffect(() => {
    // Descarta o que saiu do cardápio desde a última visita.
    setLinhas(lerSacola().filter((l) => conferirSacola([l], produtos)));
    setConsumo(lerConsumo());
    setLido(true);
  }, [produtos]);
  useEffect(() => { if (lido) gravarSacola(linhas); }, [lido, linhas]);

  const adicionar = (novas: Linha[]) => {
    setLinhas((atuais) => {
      const proximas = atuais.map((l) => ({ ...l }));
      for (const { id, quantidade, retirados } of novas) {
        const nova = { id, quantidade, retirados };
        if (!conferirSacola([nova], produtos)) continue;
        const igual = proximas.find((l) => chave(l) === chave(nova));
        if (igual) igual.quantidade = Math.min(20, igual.quantidade + quantidade);
        else proximas.push(nova);
      }
      return proximas;
    });
    setAberta(true);
  };
  const trocarConsumo = (c: Consumo) => {
    setConsumo(c);
    gravarConsumo(c);
  };

  const total = linhas.reduce((soma, l) => soma + (produtos.get(l.id)?.preco ?? 0) * l.quantidade, 0);
  const sacola = (
    <Sacola
      linhas={linhas} setLinhas={setLinhas} produtos={produtos} total={total} consumo={consumo} setConsumo={trocarConsumo}
      finalizar={() => { setAberta(false); setFinalizando(true); }}
    />
  );
  return (
    <ContextoDaLoja value={{ cardapio, quantidade: linhas.reduce((n, l) => n + l.quantidade, 0), total, adicionar, abrirSacola: () => setAberta(true), sacola }}>
      {children}
      <Janela aberta={aberta} fechar={() => setAberta(false)} nome="Sacola" className="sheet">
        <button className="round close" aria-label="Fechar sacola" onClick={() => setAberta(false)}><X /></button>
        {sacola}
      </Janela>
      <Janela aberta={finalizando} fechar={() => setFinalizando(false)} nome="Quase lá!" className="box">
        <Finalizar
          linhas={linhas} consumo={consumo} cancelar={() => setFinalizando(false)}
          pronto={(id) => {
            setLinhas([]);
            setFinalizando(false);
            router.push(`/pagamento/${id}`);
          }}
        />
      </Janela>
    </ContextoDaLoja>
  );
}

export function Janela({ aberta, fechar, nome, className, children }: { aberta: boolean; fechar: () => void; nome: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const janela = ref.current;
    if (aberta && !janela?.open) janela?.showModal();
    else if (!aberta) janela?.close();
    const travar = () => document.documentElement.classList.toggle("locked", document.querySelector("dialog[open]") !== null);
    travar();
    return () => { janela?.close(); travar(); };
  }, [aberta]);
  return (
    <dialog ref={ref} className={className} aria-label={nome} onCancel={(e) => { e.preventDefault(); fechar(); }} onClick={(e) => { if (e.target === ref.current) fechar(); }}>
      {aberta && <div className="inner">{children}</div>}
    </dialog>
  );
}

function Sacola({ linhas, setLinhas, produtos, total, consumo, setConsumo, finalizar }: {
  linhas: Linha[]; setLinhas: (l: Linha[]) => void; produtos: Map<string, Produto>; total: number;
  consumo: Consumo; setConsumo: (c: Consumo) => void; finalizar: () => void;
}) {
  return (
    <div className="bag">
      <h2>Sacola</h2>
      {linhas.length === 0 ? (
        <div className="empty"><ShoppingBasket aria-hidden="true" /><p>Sua sacola está vazia.</p><p className="muted">Escolha um item do cardápio para começar.</p></div>
      ) : (
        <>
          <ul>
            {linhas.map((l) => {
              const { nome = "", preco = 0 } = produtos.get(l.id) ?? {};
              const esta = chave(l);
              return (
                <li key={esta}>
                  <img src={foto(l.id)} alt="" />
                  <div>
                    <h3>{nome}</h3>
                    {l.retirados.length > 0 && <p className="muted">{semItens(l.retirados)}</p>}
                    <strong>{dinheiro(preco * l.quantidade)}</strong>
                    <Quantidade valor={l.quantidade} nome={nome} mudar={(n) => setLinhas(linhas.map((x) => (chave(x) === esta ? { ...x, quantidade: n } : x)))} />
                  </div>
                  <button className="remove" aria-label={`Remover ${nome}`} onClick={() => setLinhas(linhas.filter((x) => chave(x) !== esta))}><Trash2 /></button>
                </li>
              );
            })}
          </ul>
          <div className="switch" role="group" aria-label="Forma de consumo">
            {(["aqui", "levar"] as const).map((c) => (
              <button key={c} aria-pressed={consumo === c} onClick={() => setConsumo(c)}>{nomeDoConsumo[c]}</button>
            ))}
          </div>
          <p className="sum"><span>Total</span><strong>{dinheiro(total)}</strong></p>
          <button className="btn yellow" onClick={finalizar}>Finalizar pedido</button>
        </>
      )}
    </div>
  );
}

function Finalizar({ linhas, consumo, cancelar, pronto }: { linhas: Linha[]; consumo: Consumo; cancelar: () => void; pronto: (id: string) => void }) {
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, enviar] = useTransition();
  const submeter = (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return setErro("Digite seu nome para chamarmos no balcão.");
    enviar(async () => {
      const resposta = await finalizar(nome, consumo, linhas).catch(() => ({ erro: "Sem conexão. Tente de novo." }));
      if ("id" in resposta) pronto(resposta.id);
      else setErro(resposta.erro);
    });
  };
  return (
    <form onSubmit={submeter} noValidate>
      <h2>Quase lá!</h2>
      <p className="muted">Usamos seu nome para chamar no balcão. Ele é apagado depois de 30 dias.</p>
      <div className="field">
        <label htmlFor="nome">Seu nome</label>
        <input id="nome" autoComplete="off" maxLength={40} placeholder="Como podemos chamar você?" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={!!erro} aria-describedby={erro ? "erro-nome" : undefined} />
        {erro && <p id="erro-nome" className="error" role="alert">{erro}</p>}
      </div>
      <div className="row">
        <button type="button" className="btn plain" onClick={cancelar}>Cancelar</button>
        <button className="btn red" disabled={enviando}>{enviando ? "Enviando..." : "Ir para o pagamento"}</button>
      </div>
    </form>
  );
}
