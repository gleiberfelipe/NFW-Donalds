"use client";

import { ShoppingBag, Utensils } from "lucide-react";
import { useRouter } from "next/navigation";
import { nomeDoConsumo, type Consumo } from "@/lib/tipos";
import { gravarConsumo } from "./guardado";

export function EscolhaDeConsumo() {
  const router = useRouter();
  const escolher = (consumo: Consumo) => {
    gravarConsumo(consumo);
    router.push("/cardapio");
  };
  return (
    <div className="methods">
      <button onClick={() => escolher("aqui")}><Utensils /><span>{nomeDoConsumo.aqui}</span></button>
      <button onClick={() => escolher("levar")}><ShoppingBag /><span>{nomeDoConsumo.levar}</span></button>
    </div>
  );
}
