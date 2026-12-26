export type Consumo = "aqui" | "levar";
export const nomeDoConsumo: Record<Consumo, string> = { aqui: "Para comer aqui", levar: "Para levar" };

export type Meio = "stripe" | "mercadopago";
export const nomeDoMeio: Record<Meio, string> = { stripe: "Stripe", mercadopago: "Mercado Pago" };

/** Preços em centavos, para as somas saírem exatas. */
export type Produto = { id: string; nome: string; descricao: string; preco: number; ingredientes: string[] };
export type Categoria = { id: string; nome: string; produtos: Produto[] };

/** O que fica na sacola. O preço não vai junto: quem define é o servidor. */
export type Linha = { id: string; quantidade: number; retirados: string[] };
export type Item = Linha & { nome: string; preco: number };
export type Pedido = {
  id: string;
  numero: number;
  nome: string;
  consumo: Consumo;
  total: number;
  itens: Item[];
  criadoEm: number;
  pagoEm: number | null;
  pagoCom: Meio | null;
};

export const loja = { nome: "FSW Burger", descricao: "Hambúrguer na brasa" };
export const dinheiro = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const chave = (l: Linha) => [l.id, ...l.retirados].join("|");
export const semItens = (retirados: string[]) => (retirados.length > 0 ? `Sem ${retirados.join(", ").toLowerCase()}` : "");

export type Situacao = "pendente" | "confirmado" | "preparo" | "pronto";
export const nomeDaSituacao: Record<Situacao, string> = {
  pendente: "Aguardando pagamento",
  confirmado: "Pagamento confirmado",
  preparo: "Em preparo",
  pronto: "Pronto para retirar",
};
/** O pagamento é conferido de verdade. A cozinha é simulada pelo tempo desde o pagamento. */
export function situacaoDe(pedido: Pedido, agora: number): Situacao {
  if (!pedido.pagoEm) return "pendente";
  const segundos = (agora - pedido.pagoEm) / 1000;
  return segundos < 15 ? "confirmado" : segundos < 60 ? "preparo" : "pronto";
}
