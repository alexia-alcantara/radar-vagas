import { GoogleGenAI } from "@google/genai";

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const TEMPO_LIMITE_MS = 30000;

const MODELOS = ["gemini-3.6-flash", "gemini-4-hydrogen"];
const TENTATIVAS_POR_MODELO = 3;

export async function executarComFallback<T>(chamarModelo: (modelo: string) => Promise<T>): Promise<T> {
  for (const modelo of MODELOS) {
    for (let tentativa = 1; tentativa <= TENTATIVAS_POR_MODELO; tentativa++) {
      try {
        console.log(`Chamando ${modelo}, tentativa ${tentativa}`);
        return await chamarModelo(modelo);
      } catch (erro) {
        const status = (erro as { status?: number }).status;
        const nomeDoErro = (erro as Error).name;
        const demorouDemais = nomeDoErro === "TimeoutError" || nomeDoErro === "AbortError";

        if (status === 429 || demorouDemais) {
          console.warn(`${modelo} ${demorouDemais ? "não respondeu a tempo" : "sem cota"}, indo para o próximo modelo`);
          break;
        }

        if (status !== 503) throw erro;

        console.warn(`${modelo} ocupado, tentativa ${tentativa} de ${TENTATIVAS_POR_MODELO}`);
        if (tentativa < TENTATIVAS_POR_MODELO) {
          await new Promise((resolver) => setTimeout(resolver, tentativa * 2000));
        }
      }
    }
  }

  throw new Error("Nenhum modelo disponível");
}