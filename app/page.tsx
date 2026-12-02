"use client";

import { useState } from "react";
import ResultadoAnalise from "@/components/ResultadoAnalise";
import type { AnaliseVaga } from "@/lib/tipos";

const VAGA_DE_EXEMPLO =
  "Empresa: Loja Bacana. Desenvolvedora Front-end Pleno, remoto. Requisitos: React, TypeScript, Next.js, Tailwind, testes com Jest, consumo de APIs REST. Diferencial: experiência com e-commerce.";

function PainelEspera({ analisando }: { analisando: boolean }) {
  return (
    <div className="min-h-80 rounded-3xl border border-dashed border-linha flex flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="relative size-32" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border border-linha" />
        <div className="absolute inset-5 rounded-full border border-linha" />
        <div className="absolute inset-10 rounded-full border border-linha" />
        {analisando && (
          <div
            className="absolute inset-0 rounded-full motion-safe:animate-varredura"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 72%, color-mix(in srgb, var(--color-radar) 40%, transparent))",
            }}
          />
        )}
        <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radar" />
      </div>

      <p className="max-w-xs leading-relaxed text-tinta-suave">
        {analisando
          ? "Lendo a vaga e comparando com o seu perfil..."
          : "Cole uma vaga para ver o que você já tem, o que tem em parte e o que falta."}
      </p>
    </div>
  );
}

export default function Home() {
  const [textoVaga, setTextoVaga] = useState("");
  const [analise, setAnalise] = useState<AnaliseVaga | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  async function analisarVaga() {
    setCarregando(true);
    setAnalise(null);
    setFalhou(false);

    try {
      const resposta = await fetch("/api/analyze-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textoVaga }),
      });

      if (!resposta.ok) {
        console.error("Erro ao analisar vaga:", resposta.status);
        setFalhou(true);
        return;
      }

      setAnalise(await resposta.json());
    } catch (erro) {
      console.error("Erro ao analisar vaga:", erro);
      setFalhou(true);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 lg:py-16 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 items-start">
      <section className="flex flex-col gap-6 lg:sticky lg:top-28">
        <div>
          <h1 className="font-titulo text-4xl sm:text-5xl font-semibold leading-[1.05] tracking-tight">
            Cole a vaga.
            <br />
            Veja onde você está.
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-tinta-suave">
            A IA compara os requisitos com o seu perfil e mostra o que você já tem, o que tem em parte e o que falta.
          </p>
        </div>

        <form
          className="flex flex-col gap-3"
          onSubmit={(evento) => {
            evento.preventDefault();
            analisarVaga();
          }}
        >
          <label htmlFor="texto-vaga" className="sr-only">
            Texto da vaga
          </label>
          <textarea
            id="texto-vaga"
            className="h-64 w-full resize-y rounded-2xl border border-linha bg-cartao p-4 leading-relaxed placeholder:text-tinta-suave/70 focus:outline-none focus:ring-2 focus:ring-radar"
            placeholder="Cole aqui a descrição completa da vaga..."
            value={textoVaga}
            onChange={(evento) => setTextoVaga(evento.target.value)}
          />

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="rounded-full bg-tinta px-6 py-3 font-medium text-papel transition-colors hover:bg-radar disabled:opacity-40 disabled:hover:bg-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-radar"
              disabled={carregando || !textoVaga.trim()}
            >
              {carregando ? "Analisando..." : "Analisar vaga"}
            </button>

            {!textoVaga && (
              <button
                type="button"
                className="text-sm text-tinta-suave underline underline-offset-4 hover:text-tinta"
                onClick={() => setTextoVaga(VAGA_DE_EXEMPLO)}
              >
                Usar uma vaga de exemplo
              </button>
            )}
          </div>
        </form>

        {falhou && (
          <p role="alert" className="rounded-2xl bg-falta/10 p-4 text-sm leading-relaxed text-falta">
            A análise não foi concluída. O serviço de IA pode estar sobrecarregado: tente de novo em alguns segundos.
          </p>
        )}
      </section>

      <section aria-live="polite">
        {analise ? <ResultadoAnalise analise={analise} /> : <PainelEspera analisando={carregando} />}
      </section>
    </main>
  );
}