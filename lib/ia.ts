import { GenerateContentResponse, ThinkingLevel } from "@google/genai";
import { ai, executarComFallback, TEMPO_LIMITE_MS } from "@/lib/gemini";
import { gerarTextoComGroq, transmitirTextoComGroq } from "@/lib/groq";

const TEMPO_LIMITE_STREAMING_MS = 60000;
const groqComoPrincipal = process.env.IA_PRINCIPAL === "groq";

async function* extrairTextosDoGemini(respostaDoModelo: AsyncGenerator<GenerateContentResponse>) {
  for await (const pedaco of respostaDoModelo) {
    if (pedaco.text) yield pedaco.text;
  }
}

export async function gerarTexto(conteudo: string, formatoJson = false): Promise<string> {
  if (groqComoPrincipal) return gerarTextoComGroq(conteudo, formatoJson);

  try {
    const resposta = await executarComFallback((modelo) =>
      ai.models.generateContent({
        model: modelo,
        contents: conteudo,
        config: {
          ...(formatoJson && { responseMimeType: "application/json" }),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: AbortSignal.timeout(TEMPO_LIMITE_MS),
        },
      })
    );

    return resposta.text ?? "";
  } catch (erro) {
    console.warn("Gemini indisponível, usando o Groq:", erro);
    return gerarTextoComGroq(conteudo, formatoJson);
  }
}

export async function transmitirTexto(conteudo: string): Promise<AsyncIterable<string>> {
  if (groqComoPrincipal) return transmitirTextoComGroq(conteudo);

  try {
    const respostaDoModelo = await executarComFallback((modelo) =>
      ai.models.generateContentStream({
        model: modelo,
        contents: conteudo,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: AbortSignal.timeout(TEMPO_LIMITE_STREAMING_MS),
        },
      })
    );

    return extrairTextosDoGemini(respostaDoModelo);
  } catch (erro) {
    console.warn("Gemini indisponível, usando o Groq:", erro);
    return transmitirTextoComGroq(conteudo);
  }
}