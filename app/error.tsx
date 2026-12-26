"use client";

export default function Erro() {
  return (
    <main className="page">
      <div className="empty">
        <h1>A loja está fora do ar</h1>
        <p className="muted">O banco de dados não respondeu. Tente de novo em instantes ou veja a versão que roda só no navegador.</p>
        {/* Recarrega a página inteira, porque o erro pode ter acontecido no servidor. */}
        <button className="btn yellow" onClick={() => location.reload()}>Tentar de novo</button>
        <a className="link" href="https://gleiberfelipe.github.io/portfolio/#/site/fsw-donalds">Abrir a versão de demonstração</a>
      </div>
    </main>
  );
}
