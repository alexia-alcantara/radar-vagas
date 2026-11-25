"use client";

import { useState } from "react";

type AnaliseVaga = {
  empresa: string | null;
  cargo: string;
  nivel: string;
  modelo: string;
  resumo: string;
  requisitosQueTenho: string[];
  requisitosParciais: string[];
  requisitosQueFaltam: string[];
  compatibilidade: number;
  dica: string;
};

function ListaRequisitos({ titulo, itens = [], cor }: { titulo: string; itens?: string[]; cor: string }) {
  if (!itens.length) return null;

  return (
    <div>
      <h3 className={`font-semibold ${cor}`}>{titulo}</h3>
      <ul className="list-disc ml-5">
        {itens.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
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
    <main className="max-w-2xl mx-auto p-8 flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Radar de Vagas</h1>

      <textarea
        className="border rounded p-3 h-48 text-black"
        placeholder="Cole aqui o texto da vaga..."
        value={textoVaga}
        onChange={(evento) => setTextoVaga(evento.target.value)}
      />

      <button
        className="bg-blue-600 text-white rounded p-3 disabled:opacity-50"
        onClick={analisarVaga}
        disabled={carregando || !textoVaga.trim()}
      >
        {carregando ? "Analisando..." : "Analisar vaga"}
      </button>

      {falhou && (
        <p className="bg-red-50 text-red-700 rounded p-3">Não foi possível analisar a vaga.</p>
      )}

      {analise && (
        <section className="border rounded p-5 flex flex-col gap-3">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold">{analise.cargo}</h2>
              <p className="text-sm opacity-70">
                {analise.empresa ?? "Empresa não informada"} · {analise.nivel} · {analise.modelo}
              </p>
            </div>
            <span className="text-3xl font-bold">{analise.compatibilidade}%</span>
          </div>

          <p>{analise.resumo}</p>

          <ListaRequisitos titulo="✅ Você tem" itens={analise.requisitosQueTenho} cor="text-green-600" />
          <ListaRequisitos titulo="🟡 Você tem em parte" itens={analise.requisitosParciais} cor="text-yellow-600" />
          <ListaRequisitos titulo="❌ Falta" itens={analise.requisitosQueFaltam} cor="text-red-600" />

          <p className="bg-blue-50 text-blue-900 rounded p-3">💡 {analise.dica}</p>
        </section>
      )}
    </main>
  );
}