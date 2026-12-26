import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaDoProduto } from "@/componentes/produto";
import { lerCardapio } from "@/lib/pedidos";

type Props = { params: Promise<{ id: string }> };

const achar = async ({ params }: Props) => {
  const { id } = await params;
  return (await lerCardapio()).flatMap((c) => c.produtos).find((p) => p.id === id);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await achar(props))?.nome };
}

export default async function Pagina(props: Props) {
  const produto = await achar(props);
  if (!produto) notFound();
  return <PaginaDoProduto key={produto.id} produto={produto} />;
}
