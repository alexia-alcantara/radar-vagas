import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import PainelVagas from "./PainelVagas";

async function ListaVagas() {
  await connection();

  const { data: vagas, error } = await supabase
    .from("vagas")
    .select("id, cargo, empresa, compatibilidade")
    .order("criada_em", { ascending: false });

  if (error) console.error("Erro ao listar vagas:", error);

  return <PainelVagas vagas={vagas ?? []} />;
}

export default function PaginaVagas() {
  return (
    <main className="max-w-3xl mx-auto p-8 flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Minhas vagas</h1>
      <Suspense fallback={<p className="opacity-70">Carregando vagas...</p>}>
        <ListaVagas />
      </Suspense>
    </main>
  );
}