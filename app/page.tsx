import Link from "next/link";
import { Logo } from "@/componentes/pecas";
import { EscolhaDeConsumo } from "@/componentes/escolha";
import { loja } from "@/lib/tipos";

export default function Inicio() {
  return (
    <main className="welcome">
      <div className="photo" style={{ backgroundImage: "url(/img/duplo-cheddar.webp)" }} />
      <div className="choice">
        <Logo />
        <p className="brand">{loja.nome}</p>
        <h1>Seja bem-vindo!</h1>
        <p className="muted">Como você quer aproveitar sua refeição? Escolha, monte o pedido e retire no balcão pela senha.</p>
        <EscolhaDeConsumo />
        <Link className="link" href="/pedidos">Ver meus pedidos</Link>
      </div>
    </main>
  );
}
