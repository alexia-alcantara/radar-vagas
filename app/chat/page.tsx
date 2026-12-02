"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

type VagaUsada = { id: number; cargo: string; empresa: string | null };

type Mensagem = {
  autor: "voce" | "radar";
  texto: string;
  vagasUsadas?: VagaUsada[];
};

const PERGUNTAS_SUGERIDAS = [
  "Quais tecnologias mais aparecem nas vagas que eu ainda não sei?",
  "Qual vaga combina mais com o meu perfil e por quê?",
  "O que eu deveria estudar primeiro pra aumentar minhas chances?",
];

const MENSAGEM_DE_FALHA =
  "Não consegui responder agora. Tente de novo em instantes.";

export default function Chat() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [pergunta, setPergunta] = useState("");
  const [respondendo, setRespondendo] = useState(false);

  function atualizarUltimaMensagem(alteracao: Partial<Mensagem>) {
    setMensagens((anteriores) => {
      const ultima = anteriores[anteriores.length - 1];
      return [...anteriores.slice(0, -1), { ...ultima, ...alteracao }];
    });
  }

  async function enviarPergunta(textoPergunta: string) {
    if (!textoPergunta.trim() || respondendo) return;

    setPergunta("");
    setRespondendo(true);
    setMensagens((anteriores) => [
      ...anteriores,
      { autor: "voce", texto: textoPergunta },
      { autor: "radar", texto: "" },
    ]);

    try {
      const resposta = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: textoPergunta }),
      });

      if (!resposta.ok || !resposta.body) {
        console.error("Erro ao enviar pergunta:", resposta.status);
        atualizarUltimaMensagem({ texto: MENSAGEM_DE_FALHA });
        return;
      }

      const cabecalhoVagas = resposta.headers.get("X-Vagas-Usadas");
      const vagasUsadas = cabecalhoVagas
        ? JSON.parse(decodeURIComponent(cabecalhoVagas))
        : [];
      atualizarUltimaMensagem({ vagasUsadas });

      const leitor = resposta.body.getReader();
      const decodificador = new TextDecoder();
      let textoRecebido = "";

      while (true) {
        const { done, value } = await leitor.read();
        if (done) break;

        textoRecebido += decodificador.decode(value, { stream: true });
        atualizarUltimaMensagem({ texto: textoRecebido });
      }
    } catch (erro) {
      console.error("Erro ao receber resposta do chat:", erro);
      atualizarUltimaMensagem({ texto: MENSAGEM_DE_FALHA });
    } finally {
      setRespondendo(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto p-8 flex flex-col gap-4 min-h-screen">
      <h1 className="text-2xl font-bold">Converse com suas vagas</h1>

      {!mensagens.length && (
        <div className="flex flex-col gap-2">
          <p className="opacity-70">Experimente perguntar:</p>
          {PERGUNTAS_SUGERIDAS.map((sugestao) => (
            <button
              key={sugestao}
              className="border rounded p-3 text-left hover:bg-gray-50"
              onClick={() => enviarPergunta(sugestao)}
            >
              {sugestao}
            </button>
          ))}
        </div>
      )}

      <section className="flex flex-col gap-3 flex-1">
        {mensagens.map((mensagem, indice) => (
          <div
            key={indice}
            className={`rounded p-4 max-w-[85%] ${
              mensagem.autor === "voce"
                ? "bg-blue-600 text-white self-end"
                : "bg-gray-100 text-black self-start"
            }`}
          >
            {mensagem.autor === "radar" ? (
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>
                  {mensagem.texto ||
                    (respondendo ? "Procurando nas suas vagas..." : "")}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="whitespace-pre-wrap">{mensagem.texto}</p>
            )}

            {!!mensagem.vagasUsadas?.length && (
              <p className="text-xs opacity-60 mt-3">
                Baseado em:{" "}
                {mensagem.vagasUsadas
                  .map(
                    (vaga) =>
                      `${vaga.cargo} (${vaga.empresa ?? "empresa não informada"})`,
                  )
                  .join(" · ")}
              </p>
            )}
          </div>
        ))}
      </section>

      <form
        className="flex gap-2 sticky bottom-4"
        onSubmit={(evento) => {
          evento.preventDefault();
          enviarPergunta(pergunta);
        }}
      >
        <input
          className="border rounded p-3 flex-1 text-black bg-white"
          placeholder="Pergunte algo sobre suas vagas..."
          value={pergunta}
          onChange={(evento) => setPergunta(evento.target.value)}
        />
        <button
          className="bg-blue-600 text-white rounded px-4 disabled:opacity-50"
          disabled={respondendo || !pergunta.trim()}
        >
          Enviar
        </button>
      </form>
    </main>
  );
}
