# Radar de Vagas

Aplicação que usa IA generativa para analisar vagas de tecnologia: extrai os requisitos, compara com um perfil profissional, permite buscar vagas por significado e responde perguntas sobre as vagas salvas.

https://github.com/user-attachments/assets/44075387-1f62-4c38-84b1-1ce5a9cbaf42

## Funcionalidades

- **Análise de vagas com IA:** cole a descrição de uma vaga e receba cargo, nível, modelo de trabalho, requisitos atendidos, parciais e faltantes, percentual de compatibilidade e uma dica de preparação.
- **Busca semântica:** encontre vagas pelo sentido. Buscar "loja virtual" encontra vagas de e-commerce, mesmo sem essas palavras no texto.
- **Vagas parecidas:** a partir de uma vaga, lista as mais semelhantes.
- **Chat com RAG:** pergunte, por exemplo, "o que eu deveria estudar primeiro?" e a IA responde com base nas vagas salvas, mostrando quais vagas usou e exibindo a resposta em tempo real (streaming).

## Tecnologias

- **Next.js** (App Router, Server Components, Route Handlers) e **TypeScript**
- **Google Gemini API** (`@google/genai`) para análise, extração de dados em JSON e respostas do chat
- **Groq** (`openai/gpt-oss-120b`) como provedor de IA reserva
- **Embeddings** com `gemini-embedding-001`
- **Supabase / PostgreSQL** com **pgvector** (índice HNSW e similaridade de cosseno)
- **Tailwind CSS** e `react-markdown`

## Como funciona

1. **Análise:** a vaga é enviada para a IA com um prompt que define o formato da resposta em JSON.
2. **Armazenamento:** a análise volta para a tela e, em segundo plano (`after()` do Next.js), a vaga é transformada em embedding e salva no PostgreSQL.
3. **Busca:** o texto digitado também vira embedding, e o pgvector retorna as vagas mais próximas por similaridade de cosseno.
4. **Chat (RAG):** a pergunta vira embedding, o pgvector busca as vagas mais relacionadas, elas entram no prompt como contexto e a resposta é transmitida aos poucos para a tela.

## Decisões técnicas

- **Fallback entre provedores:** o Gemini é o principal e o Groq assume automaticamente quando ele está indisponível.
- **Retry com backoff** quando o modelo está sobrecarregado (erro 503).
- **Fallback entre modelos** quando a cota de um deles acaba (erro 429).
- **Timeout** para não deixar a requisição presa quando a API não responde.
- **Nível de raciocínio baixo** (`thinkingLevel`) para reduzir a latência em tarefas de extração simples.
- **Tipos de tarefa diferentes nos embeddings:** `RETRIEVAL_DOCUMENT` para as vagas e `RETRIEVAL_QUERY` para as buscas.
- **Fontes da resposta no chat:** a tela mostra em quais vagas a IA se baseou, para a resposta poder ser conferida.
- **Row Level Security (RLS)** habilitado; o acesso ao banco e às chaves de IA acontece só no servidor.

## Como rodar

1. Clone o repositório e instale as dependências:
   ```bash
   npm install
   ```
2. Crie um projeto no [Supabase](https://supabase.com) e rode o SQL de `supabase/schema.sql` no SQL Editor.
3. Crie uma chave da API do Gemini no [Google AI Studio](https://aistudio.google.com) e, opcionalmente, uma chave do [Groq](https://console.groq.com) para o provedor reserva.
4. Copie `.env.example` para `.env.local` e preencha as variáveis. Para usar o Groq como principal, defina `IA_PRINCIPAL=groq`.
5. Rode o projeto:
   ```bash
   npm run dev
   ```

- `http://localhost:3000`: análise de vagas
- `http://localhost:3000/vagas`: vagas salvas e busca semântica
- `http://localhost:3000/chat`: chat com as vagas salvas

## Próximos passos

- Suporte a múltiplos usuários (multi-tenant) com políticas de RLS
- Histórico de conversa no chat
- Validação do JSON retornado pela IA com Zod
