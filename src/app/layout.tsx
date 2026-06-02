/**
 * Layout raiz do AprovaENEM
 * - Header fixo com glassmorphism aplicado em todas as páginas
 * - Importa globals.css com o design system base
 */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AprovaENEM 2026 | Simulados e Correção de Redação com IA",
  description:
    "O ENEM 2026 não precisa ser um pesadelo. Descubra exatamente o que estudar e tenha suas redações corrigidas por IA em segundos. Apenas R$ 17,99/mês.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.svg", type: "image/svg+xml" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
      </body>
    </html>
  );
}
