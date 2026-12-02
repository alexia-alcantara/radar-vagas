create extension if not exists vector;

create table vagas (
  id bigint generated always as identity primary key,
  cargo text not null,
  empresa text,
  compatibilidade int,
  analise jsonb not null,
  texto_original text not null,
  embedding vector(768) not null,
  criada_em timestamptz default now()
);

alter table vagas enable row level security;

create index on vagas using hnsw (embedding vector_cosine_ops);

create or replace function buscar_vagas_parecidas(
  embedding_busca vector(768),
  quantidade int default 5
)
returns table (id bigint, cargo text, empresa text, compatibilidade int, similaridade float)
language sql stable
as $$
  select id, cargo, empresa, compatibilidade, 1 - (embedding <=> embedding_busca)
  from vagas
  order by embedding <=> embedding_busca
  limit quantidade;
$$;

create or replace function vagas_parecidas_com(
  id_vaga bigint,
  quantidade int default 5
)
returns table (id bigint, cargo text, empresa text, compatibilidade int, similaridade float)
language sql stable
as $$
  select outra.id, outra.cargo, outra.empresa, outra.compatibilidade,
         1 - (outra.embedding <=> referencia.embedding)
  from vagas outra, vagas referencia
  where referencia.id = id_vaga and outra.id <> id_vaga
  order by outra.embedding <=> referencia.embedding
  limit quantidade;
$$;

create or replace function buscar_contexto_vagas(
  embedding_busca vector(768),
  quantidade int default 6
)
returns table (id bigint, cargo text, empresa text, analise jsonb, similaridade float)
language sql stable
as $$
  select id, cargo, empresa, analise, 1 - (embedding <=> embedding_busca)
  from vagas
  order by embedding <=> embedding_busca
  limit quantidade;
$$;