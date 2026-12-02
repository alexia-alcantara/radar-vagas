"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGINAS = [
  { endereco: "/", rotulo: "Analisar vaga" },
  { endereco: "/vagas", rotulo: "Minhas vagas" },
  { endereco: "/chat", rotulo: "Conversar" },
];

function IconeRadar() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <path d="M12 12 L19 5" stroke="var(--color-radar)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.6" fill="var(--color-radar)" />
    </svg>
  );
}

export default function Navegacao() {
  const caminhoAtual = usePathname();

  return (
    <header className="sticky top-0 z-10 border-b border-linha bg-papel/85 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-titulo text-lg font-semibold">
          <IconeRadar />
          <span className="hidden sm:inline">Radar de Vagas</span>
        </Link>

        <nav className="flex gap-1">
          {PAGINAS.map(({ endereco, rotulo }) => {
            const paginaAtual = caminhoAtual === endereco;

            return (
              <Link
                key={endereco}
                href={endereco}
                aria-current={paginaAtual ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-radar ${
                  paginaAtual ? "bg-tinta text-papel" : "text-tinta-suave hover:bg-linha/70 hover:text-tinta"
                }`}
              >
                {rotulo}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}