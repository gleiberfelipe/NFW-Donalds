import "server-only";
import pg from "pg";
import { conexao } from "./conexao.mjs";

const guardado = globalThis as { conexoes?: pg.Pool };

export function banco() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não definida");
  if (!guardado.conexoes) {
    guardado.conexoes = new pg.Pool({ ...conexao(process.env.DATABASE_URL), max: 3, idleTimeoutMillis: 10_000 });
    guardado.conexoes.on("error", (erro) => console.error("Conexão com o banco caiu:", erro.message));
  }
  return guardado.conexoes;
}
