// Cria as tabelas e atualiza o cardápio. Roda antes de cada build.
import { readFile } from "node:fs/promises";
import pg from "pg";
import { conexao } from "../lib/conexao.mjs";

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL não definida: pulei a criação das tabelas.");
  process.exit(0);
}

const ler = (arquivo) => readFile(new URL(`../banco/${arquivo}`, import.meta.url), "utf8");
const cardapio = JSON.parse(await ler("cardapio.json"));
const cliente = new pg.Client(conexao(process.env.DATABASE_URL));
await cliente.connect();
try {
  await cliente.query("begin");
  await cliente.query("select pg_advisory_xact_lock(4711)"); // dois builds ao mesmo tempo não se atropelam
  await cliente.query(await ler("001_inicial.sql"));
  for (const [ordem, c] of cardapio.entries()) {
    await cliente.query(
      "insert into donalds.categorias (id, nome, ordem) values ($1, $2, $3) on conflict (id) do update set nome = excluded.nome, ordem = excluded.ordem",
      [c.id, c.nome, ordem],
    );
    for (const [posicao, p] of c.produtos.entries()) {
      await cliente.query(
        `insert into donalds.produtos (id, categoria_id, nome, descricao, preco, ingredientes, ordem) values ($1, $2, $3, $4, $5, $6, $7)
         on conflict (id) do update set categoria_id = excluded.categoria_id, nome = excluded.nome, descricao = excluded.descricao,
           preco = excluded.preco, ingredientes = excluded.ingredientes, ordem = excluded.ordem, ativo = true`,
        [p.id, c.id, p.nome, p.descricao, p.preco, p.ingredientes, posicao],
      );
    }
  }
  // Produto que saiu do cardápio some da loja, mas continua nos pedidos antigos.
  await cliente.query("update donalds.produtos set ativo = false where id <> all($1)", [cardapio.flatMap((c) => c.produtos.map((p) => p.id))]);
  await cliente.query("commit");
  console.log("Banco pronto.");
} catch (erro) {
  await cliente.query("rollback").catch(() => {});
  throw erro;
} finally {
  await cliente.end();
}
