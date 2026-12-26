import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { loja } from "@/lib/tipos";

export const metadata: Metadata = {
  title: { default: `${loja.nome} | Autoatendimento`, template: `%s | ${loja.nome}` },
  description: "Monte o pedido, pague com Stripe ou Mercado Pago em modo de teste e acompanhe o preparo pela senha.",
};
export const viewport: Viewport = { themeColor: "#d92a1c" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
