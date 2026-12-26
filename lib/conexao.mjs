/**
 * Opções do pg a partir da DATABASE_URL.
 * O Supabase usa um certificado próprio, que o Node não conhece. Fora da máquina
 * local a conexão é sempre criptografada, como no sslmode=require do psql.
 * @param {string} endereco
 */
export function conexao(endereco) {
  const url = new URL(endereco);
  const local = ["localhost", "127.0.0.1"].includes(url.hostname);
  url.searchParams.delete("sslmode");
  return { connectionString: url.toString(), ssl: local ? false : { rejectUnauthorized: false }, connectionTimeoutMillis: 8000 };
}
