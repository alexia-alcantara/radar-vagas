"use client";

import { useState } from "react";

type ResultadoComparacao = {
  tamanhoVetor: number;
  previaVetores: number[][];
  similaridades: number[][];
};

const TEXTOS_EXEMPLO = [
  "Vaga de desenvolvedora React remoto",
  "Front-end com Next.js e TypeScript, home office",
  "Back-end Java com Spring Boot",
  "Confeiteira para padaria no centro",
].join("\n");

function corDaSimilaridade(valor: number) {
  if (valor >= 0.85) return "bg-green-600 text-white";
  if (valor >= 0.7) return "bg-yellow-400 text-black";
  return "bg-gray-200 text-black";
}

export default function CompararTextos() {
  const [textosDigitados, setTextosDigitados] = useState(TEXTOS_EXEMPLO);
  const [resultado, setResultado] = useState<ResultadoComparacao | null>(null);
  const [carregando, setCarregando] = useState(false);

  const textos = textosDigitados.split("\n").map((linha) => linha.trim()).filter(Boolean);

  async function compararTextos() {
    setCarregando(true);
    setResultado(null);

    try {
      const resposta = await fetch("/api/compare-texts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textos }),
      });

      if (!resposta.ok) {
        console.error("Erro ao comparar textos:", resposta.status);
        return;
      }

      setResultado(await resposta.json());
    } catch (erro) {
      console.error("Erro ao comparar textos:", erro);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto p-8 flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Laboratório de Embeddings</h1>
      <p className="opacity-70">Um texto por linha.</p>

      <textarea
        className="border rounded p-3 h-40 text-black"
        value={textosDigitados}
        onChange={(evento) => setTextosDigitados(evento.target.value)}
      />

      <button
        className="bg-blue-600 text-white rounded p-3 disabled:opacity-50"
        onClick={compararTextos}
        disabled={carregando || textos.length < 2}
      >
        {carregando ? "Comparando..." : "Comparar textos"}
      </button>

      {resultado && (
        <>
          <section className="border rounded p-4">
            <h2 className="font-semibold mb-2">
              Cada texto virou {resultado.tamanhoVetor} números. Os 5 primeiros:
            </h2>
            {resultado.previaVetores.map((previa, indice) => (
              <p key={textos[indice]} className="font-mono text-sm">
                <strong>{textos[indice]}</strong>: [{previa.map((numero) => numero.toFixed(3)).join(", ")}, ...]
              </p>
            ))}
          </section>

          <section className="border rounded p-4 overflow-auto">
            <h2 className="font-semibold mb-2">Similaridade entre os textos</h2>
            <table className="text-sm">
              <thead>
                <tr>
                  <th />
                  {textos.map((texto) => (
                    <th key={texto} className="p-2 max-w-32 text-left align-bottom">{texto}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resultado.similaridades.map((linha, indiceLinha) => (
                  <tr key={textos[indiceLinha]}>
                    <th className="p-2 text-left max-w-48">{textos[indiceLinha]}</th>
                    {linha.map((valor, indiceColuna) => (
                      <td key={textos[indiceColuna]} className={`p-2 text-center ${corDaSimilaridade(valor)}`}>
                        {valor.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}