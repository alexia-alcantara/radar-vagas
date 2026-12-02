const ENDERECO_GROQ = "https://api.groq.com/openai/v1/chat/completions";
const MODELO_GROQ = "openai/gpt-oss-120b";
const TEMPO_LIMITE_GROQ_MS = 60000;

async function chamarGroq(conteudo: string, { formatoJson = false, streaming = false } = {}) {
  const resposta = await fetch(ENDERECO_GROQ, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODELO_GROQ,
      messages: [{ role: "user", content: conteudo }],
      stream: streaming,
      ...(formatoJson && { response_format: { type: "json_object" } }),
    }),
    signal: AbortSignal.timeout(TEMPO_LIMITE_GROQ_MS),
  });

  if (!resposta.ok) {
    throw new Error(`Groq respondeu ${resposta.status}: ${await resposta.text()}`);
  }

  return resposta;
}

export async function gerarTextoComGroq(conteudo: string, formatoJson = false): Promise<string> {
  console.log(`Chamando ${MODELO_GROQ} no Groq`);
  const resposta = await chamarGroq(conteudo, { formatoJson });
  const dados = await resposta.json();
  return dados.choices[0].message.content;
}

export async function* transmitirTextoComGroq(conteudo: string): AsyncGenerator<string> {
  console.log(`Chamando ${MODELO_GROQ} no Groq (streaming)`);
  const resposta = await chamarGroq(conteudo, { streaming: true });
  if (!resposta.body) return;

  const leitor = resposta.body.getReader();
  const decodificador = new TextDecoder();
  let linhaIncompleta = "";

  while (true) {
    const { done, value } = await leitor.read();
    if (done) break;

    const linhas = (linhaIncompleta + decodificador.decode(value, { stream: true })).split("\n");
    linhaIncompleta = linhas.pop() ?? "";

    for (const linha of linhas) {
      const dado = linha.replace(/^data: /, "").trim();
      if (!dado || dado === "[DONE]") continue;

      const pedacoDeTexto = JSON.parse(dado).choices?.[0]?.delta?.content;
      if (pedacoDeTexto) yield pedacoDeTexto;
    }
  }
}