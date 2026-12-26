import type { Linha, Produto } from "./tipos";

/** Confere no servidor o que veio do navegador. Devolve null se algo não existir no cardápio. */
export function conferirSacola(recebido: unknown, produtos: Map<string, Produto>): Linha[] | null {
  if (!Array.isArray(recebido) || recebido.length === 0 || recebido.length > 40) return null;
  const linhas: Linha[] = [];
  for (const l of recebido as Partial<Linha>[]) {
    const produto = produtos.get(String(l?.id));
    const quantidade = l?.quantidade;
    if (!produto || !Number.isInteger(quantidade) || quantidade! < 1 || quantidade! > 20 || !Array.isArray(l.retirados)) return null;
    const retirados = produto.ingredientes.filter((i) => l.retirados!.includes(i));
    if (retirados.length !== l.retirados.length) return null;
    linhas.push({ id: produto.id, quantidade: quantidade!, retirados });
  }
  return linhas;
}
