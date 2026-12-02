import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import Navegacao from "@/components/Navegacao";
import "./globals.css";

const fonteTitulo = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const fonteTexto = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Radar de Vagas",
  description: "Análise de vagas com IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${fonteTitulo.variable} ${fonteTexto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Navegacao />
        <div className="flex-1 w-full">{children}</div>
      </body>
    </html>
  );
}