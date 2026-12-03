import type { AnaliseVaga } from "@/lib/tipos";

const ROTULOS_NIVEL: Record<AnaliseVaga["nivel"], string> = {
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
  nao_informado: "Nível não informado",
};

const ROTULOS_MODELO: Record<AnaliseVaga["modelo"], string> = {
  remoto: "Remoto",
  hibrido: "Híbrido",
  presencial: "Presencial",
  nao_informado: "Modelo não informado",
};

function corDaCompatibilidade(compatibilidade: number) {
  if (compatibilidade >= 70) return "var(--color-tem)";
  if (compatibilidade >= 40) return "var(--color-parcial)";
  return "var(--color-falta)";
}

function MedidorCompatibilidade({ compatibilidade }: { compatibilidade: number }) {
  const raio = 52;
  const circunferencia = 2 * Math.PI * raio;
  const percentualValido = Math.min(Math.max(compatibilidade, 0), 100);
  const trechoPreenchido = (percentualValido / 100) * circunferencia;

  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={raio} fill="none" stroke="var(--color-linha)" strokeWidth="8" />
        <circle cx="60" cy="60" r="36" fill="none" stroke="var(--color-linha)" strokeWidth="1" strokeDasharray="2 4" />
        <circle cx="60" cy="60" r="20" fill="none" stroke="var(--color-linha)" strokeWidth="1" strokeDasharray="2 4" />
        <circle
          cx="60"
          cy="60"
          r={raio}
          fill="none"
          stroke={corDaCompatibilidade(percentualValido)}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${trechoPreenchido} ${circunferencia}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-titulo text-4xl font-semibold">{percentualValido}%</span>
        <span className="text-xs text-tinta-suave">compatível</span>
      </div>
    </div>
  );
}

type GrupoRequisitosProps = {
  titulo: string;
  itens?: string[];
  desejaveis?: string[];
  cor: string;
};

function GrupoRequisitos({ titulo, itens = [], desejaveis = [], cor }: GrupoRequisitosProps) {
  return (
    <div className="p-6">
      <h3 className="flex items-center gap-2 font-medium">
        <span className="size-2.5 rounded-full" style={{ backgroundColor: cor }} aria-hidden="true" />
        {titulo}
        <span className="ml-auto text-sm text-tinta-suave">{itens.length}</span>
      </h3>

      {itens.length ? (
        <ul className="mt-4 flex flex-col gap-2.5 text-sm leading-snug">
          {itens.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-tinta-suave">Nenhum item.</p>
      )}

      {desejaveis.length > 0 && (
        <>
          <h4 className="mt-6 text-xs font-medium uppercase tracking-wide text-tinta-suave">
            Desejáveis ({desejaveis.length})
          </h4>
          <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-snug text-tinta-suave">
            {desejaveis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function ResultadoAnalise({ analise }: { analise: AnaliseVaga }) {
  const informacoesDaVaga = [
    analise.empresa ?? "Empresa não informada",
    ROTULOS_NIVEL[analise.nivel] ?? analise.nivel,
    ROTULOS_MODELO[analise.modelo] ?? analise.modelo,
  ];

  return (
    <article className="rounded-3xl border border-linha bg-cartao">
      <header className="flex flex-col sm:flex-row gap-6 p-6 sm:p-8 sm:items-center">
        <MedidorCompatibilidade compatibilidade={analise.compatibilidade} />

        <div className="flex flex-col gap-3">
          <h2 className="font-titulo text-2xl font-semibold leading-tight">{analise.cargo}</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {informacoesDaVaga.map((informacao) => (
              <li key={informacao} className="rounded-full bg-papel px-3 py-1 text-tinta-suave">
                {informacao}
              </li>
            ))}
          </ul>
          <p className="max-w-prose leading-relaxed text-tinta-suave">{analise.resumo}</p>
        </div>
      </header>

      <div className="grid md:grid-cols-3 border-t border-linha divide-y md:divide-y-0 md:divide-x divide-linha">
        <GrupoRequisitos titulo="Você tem" itens={analise.requisitosQueTenho} cor="var(--color-tem)" />
        <GrupoRequisitos titulo="Tem em parte" itens={analise.requisitosParciais} cor="var(--color-parcial)" />
        <GrupoRequisitos
          titulo="Falta"
          itens={analise.requisitosQueFaltam}
          desejaveis={analise.desejaveisQueFaltam}
          cor="var(--color-falta)"
        />
      </div>

      <footer className="rounded-b-3xl border-t border-linha bg-radar-claro p-6 sm:p-8">
        <h3 className="font-medium text-radar">Como aumentar suas chances</h3>
        <p className="mt-2 max-w-prose leading-relaxed">{analise.dica}</p>
      </footer>
    </article>
  );
}