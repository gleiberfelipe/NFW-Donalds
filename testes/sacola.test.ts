import assert from "node:assert/strict";
import { test } from "node:test";
import { conferirSacola } from "../lib/sacola.ts";

const produtos = new Map([["x", { id: "x", nome: "X", descricao: "", preco: 1000, ingredientes: ["Queijo", "Alface"] }]]);
const conferir = (l: unknown) => conferirSacola(l, produtos);

test("aceita a sacola e ignora campos a mais, como o preço", () => {
  assert.deepEqual(conferir([{ id: "x", quantidade: 2, retirados: ["Alface"], preco: 1 }]), [{ id: "x", quantidade: 2, retirados: ["Alface"] }]);
});

test("recusa o que não existe no cardápio", () => {
  for (const ruim of [
    null, [], {}, [null], [{ id: "y", quantidade: 1, retirados: [] }],
    ...[0, -1, 1.5, 21, "2"].map((quantidade) => [{ id: "x", quantidade, retirados: [] }]),
    [{ id: "x", quantidade: 1, retirados: ["Bacon"] }], [{ id: "x", quantidade: 1 }],
  ]) assert.equal(conferir(ruim), null, JSON.stringify(ruim));
});
