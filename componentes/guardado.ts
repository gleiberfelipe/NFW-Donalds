"use client";

import type { Consumo, Linha } from "@/lib/tipos";

const chaves = { sacola: "fsw-burger:sacola", consumo: "fsw-burger:consumo" };

function ler(chave: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(chave) ?? "null");
  } catch {
    return null;
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem armazenamento (aba anônima), a sacola vale só para esta visita.
  }
}

export const lerConsumo = (): Consumo => (ler(chaves.consumo) === "levar" ? "levar" : "aqui");
export const gravarConsumo = (c: Consumo) => gravar(chaves.consumo, c);
export const lerSacola = () => {
  const valor = ler(chaves.sacola);
  return Array.isArray(valor) ? (valor as Linha[]) : [];
};
export const gravarSacola = (linhas: Linha[]) => gravar(chaves.sacola, linhas);
