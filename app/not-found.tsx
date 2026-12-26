import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="page">
      <div className="empty">
        <h1>Não encontramos esta página</h1>
        <p className="muted">O pedido pode ter sido feito em outro navegador.</p>
        <Link className="btn yellow" href="/cardapio">Ver cardápio</Link>
      </div>
    </main>
  );
}
