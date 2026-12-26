import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { banco } from "./banco";
import { conferirSacola } from "./sacola";
import type { Categoria, Consumo, Meio, Pedido, Produto } from "./tipos";

export const lerCardapio = cache(async (): Promise<Categoria[]> => {
  const { rows } = await banco().query<{ id: string; nome: string; produtos: Produto[] }>(`
    select c.id, c.nome, json_agg(json_build_object(
      'id', p.id, 'nome', p.nome, 'descricao', p.descricao, 'preco', p.preco, 'ingredientes', p.ingredientes) order by p.ordem) as produtos
    from donalds.categorias c join donalds.produtos p on p.categoria_id = c.id and p.ativo
    group by c.id order by c.ordem`);
  return rows;
});

const nomeDoCookie = "cliente";
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Cada navegador recebe um código aleatório. É ele que dá acesso aos próprios pedidos. */
async function clienteAtual() {
  const valor = (await cookies()).get(nomeDoCookie)?.value ?? "";
  return uuid.test(valor) ? valor : null;
}

export async function gravarPedido(nome: string, consumo: Consumo, sacola: unknown): Promise<string | null> {
  const produtos = new Map((await lerCardapio()).flatMap((c) => c.produtos.map((p) => [p.id, p] as const)));
  const linhas = conferirSacola(sacola, produtos);
  if (!linhas) return null;

  const cliente = (await clienteAtual()) ?? crypto.randomUUID();
  const itens = linhas.map((l, posicao) => ({ ...l, posicao, nome: produtos.get(l.id)!.nome, preco: produtos.get(l.id)!.preco }));
  const total = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);

  // Uma demonstração não precisa guardar nomes para sempre.
  await banco().query("delete from donalds.pedidos where criado_em < now() - interval '30 days'");
  // Pedido e itens no mesmo comando: ou grava tudo, ou nada.
  const { rows } = await banco().query<{ id: string }>(
    `with novo as (
       insert into donalds.pedidos (cliente, nome, consumo, total) values ($1, $2, $3, $4) returning id
     ), itens as (
       insert into donalds.itens_do_pedido (pedido_id, posicao, produto_id, nome, preco, quantidade, retirados)
       select novo.id, i.posicao, i.id, i.nome, i.preco, i.quantidade, i.retirados
       from novo, jsonb_to_recordset($5::jsonb) as i(posicao int, id text, nome text, preco int, quantidade int, retirados text[])
     )
     select id from novo`,
    [cliente, nome, consumo, total, JSON.stringify(itens)],
  );
  (await cookies()).set(nomeDoCookie, cliente, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 24 * 3600,
  });
  return rows[0].id;
}

const consulta = `
  select p.id, p.numero, p.nome, p.consumo, p.total, p.pago_com as "pagoCom",
    (extract(epoch from p.criado_em) * 1000)::float8 as "criadoEm", (extract(epoch from p.pago_em) * 1000)::float8 as "pagoEm",
    p.sessao_stripe as "sessaoStripe", p.preferencia_mp as "preferenciaMp",
    json_agg(json_build_object('id', i.produto_id, 'nome', i.nome, 'preco', i.preco, 'quantidade', i.quantidade, 'retirados', i.retirados) order by i.posicao) as itens
  from donalds.pedidos p join donalds.itens_do_pedido i on i.pedido_id = p.id`;

export type PedidoCompleto = Pedido & { sessaoStripe: string | null; preferenciaMp: string | null };

export async function meusPedidos(): Promise<PedidoCompleto[]> {
  const cliente = await clienteAtual();
  if (!cliente) return [];
  const { rows } = await banco().query<PedidoCompleto>(`${consulta} where p.cliente = $1 group by p.id order by p.criado_em desc limit 20`, [cliente]);
  return rows;
}

export async function meuPedido(id: string): Promise<PedidoCompleto | null> {
  const cliente = await clienteAtual();
  if (!cliente || !uuid.test(id)) return null;
  const { rows } = await banco().query<PedidoCompleto>(`${consulta} where p.cliente = $1 and p.id = $2 group by p.id`, [cliente, id]);
  return rows[0] ?? null;
}

export async function guardarCobranca(id: string, meio: Meio, referencia: string) {
  const coluna = meio === "stripe" ? "sessao_stripe" : "preferencia_mp";
  await banco().query(`update donalds.pedidos set ${coluna} = $2 where id = $1`, [id, referencia]);
}

/**
 * Marca como pago, uma única vez, e só se o valor recebido for o do pedido.
 * O aviso do meio de pagamento pode chegar repetido ou junto com a volta do cliente.
 */
export async function marcarPago(id: string, meio: Meio, centavos: number) {
  if (!uuid.test(id)) return;
  const { rowCount } = await banco().query(
    "update donalds.pedidos set pago_em = now(), pago_com = $2 where id = $1 and pago_em is null and total = $3",
    [id, meio, centavos],
  );
  if (!rowCount) console.warn(`Pagamento ${meio} ignorado: pedido ${id} já pago, apagado ou com outro valor.`);
}
