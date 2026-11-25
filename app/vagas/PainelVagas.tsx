"use client";

import { useState } from "react";

type ResumoVaga = {
  id: number;
  cargo: string;
  empresa: string | null;
  compatibilidade: number;
  similaridade?: number;
};

function CartaoVaga({ vaga, aoVerParecidas }: { vaga: ResumoVaga; aoVerParecidas: () => void }) {
  return (
    <li className="border rounded p-4 flex justify-between items-center gap-4">
      <div>
        <p className="font-semibold">{vaga.cargo}</p>
        <p className="text-sm opacity-70">
          {vaga.empresa ?? "Empresa não informada"} · {vaga.compatibilidade}% compatível
          {vaga.similaridade !== undefined && ` · similaridade ${vaga.similaridade.toFixed(2)}`}
        </p>
      </div>
      <button className="text-sm border rounded px-3 py-1 whitespace-nowrap" onClick={aoVerParecidas}>
        Ver parecidas
      </button>
    </li>
  );
}

export default function PainelVagas({ vagas }: { vagas: ResumoVaga[] }) {
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState<ResumoVaga[] | null>(null);
  const [tituloResultados, setTituloResultados] = useState("");

  async function pesquisar(corpo: { busca?: string; idVaga?: number }, titulo: string) {
    try {
      const resposta = await fetch("/api/search-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });

      if (!resposta.ok) {
        console.error("Erro ao buscar vagas:", resposta.status);
        return;
      }

      setResultados(await resposta.json());
      setTituloResultados(titulo);
    } catch (erro) {
      console.error("Erro ao buscar vagas:", erro);
    }
  }

  const vagasExibidas = resultados ?? vagas;

  return (
    <>
      <form
        className="flex gap-2"
        onSubmit={(evento) => {
          evento.preventDefault();
          pesquisar({ busca }, `Resultados para "${busca}"`);
        }}
      >
        <input
          className="border rounded p-3 flex-1 text-black"
          placeholder='Ex.: "front-end remoto com React"'
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
        <button className="bg-blue-600 text-white rounded px-4" disabled={!busca.trim()}>
          Buscar
        </button>
      </form>

      {resultados && (
        <div className="flex justify-between items-center">
          <h2 className="font-semibold">{tituloResultados}</h2>
          <button className="text-sm underline" onClick={() => setResultados(null)}>
            Ver todas
          </button>
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {vagasExibidas.map((vaga) => (
          <CartaoVaga
            key={vaga.id}
            vaga={vaga}
            aoVerParecidas={() => pesquisar({ idVaga: vaga.id }, `Parecidas com "${vaga.cargo}"`)}
          />
        ))}
      </ul>

      {!vagasExibidas.length && <p className="opacity-70">Nenhuma vaga ainda.</p>}
    </>
  );
}