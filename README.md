# Radar de Vagas

Aplicação que usa IA generativa para analisar vagas de tecnologia: extrai os requisitos, compara com um perfil profissional e permite buscar vagas por significado, não só por palavra-chave.

## Funcionalidades

- **Análise de vagas com IA:** cole a descrição de uma vaga e receba cargo, nível, modelo de trabalho, requisitos atendidos, parciais e faltantes, percentual de compatibilidade e uma dica de preparação.
- **Busca semântica:** encontre vagas pelo sentido. Buscar "loja virtual" encontra vagas de e-commerce, mesmo sem essas palavras no texto.
- **Vagas parecidas:** a partir de uma vaga, lista as mais semelhantes.

## Tecnologias

- **Next.js** (App Router, Server Components, Route Handlers) e **TypeScript**
- **Google Gemini API** (`@google/genai`) para análise e extração de dados em JSON
- **Embeddings** com `gemini-embedding-001`
- **Supabase / PostgreSQL** com **pgvector** (índice HNSW e similaridade de cosseno)
- **Tailwind CSS**

## Como funciona

1. A vaga é enviada para o Gemini com um prompt que define o formato da resposta em JSON.
2. A análise volta para a tela e, em segundo plano (`after()` do Next.js), a vaga é transformada em embedding e salva no PostgreSQL.
3. Nas buscas, o texto digitado também vira embedding, e o pgvector retorna as vagas mais próximas por similaridade de cosseno.

## Decisões técnicas

- **Retry com backoff** quando o modelo está sobrecarregado (erro 503).
- **Fallback entre modelos** quando a cota de um deles acaba (erro 429).
- **Timeout** para não deixar a requisição presa quando a API não responde.
- **Nível de raciocínio baixo** (`thinkingLevel`) para reduzir a latência em uma tarefa de extração simples.
- **Tipos de tarefa diferentes nos embeddings:** `RETRIEVAL_DOCUMENT` para as vagas e `RETRIEVAL_QUERY` para as buscas.
- **Row Level Security (RLS)** habilitado; o acesso ao banco acontece só no servidor.

## Como rodar

1. Clone o repositório e instale as dependências:
   ```bash
   npm install
   ```
2. Crie um projeto no [Supabase](https://supabase.com) e rode o SQL de `supabase/schema.sql` no SQL Editor.
3. Crie uma chave da API do Gemini no [Google AI Studio](https://aistudio.google.com).
4. Copie `.env.example` para `.env.local` e preencha as variáveis.
5. Rode o projeto:
   ```bash
   npm run dev
   ```

- `http://localhost:3000`: análise de vagas
- `http://localhost:3000/vagas`: vagas salvas e busca semântica

## Próximos passos

- Chat com RAG para responder perguntas sobre as vagas salvas
- Suporte a múltiplos usuários (multi-tenant) com políticas de RLS