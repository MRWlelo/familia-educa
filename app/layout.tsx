import './globals.css';
import { Inter } from 'next/font/google';
import type { Metadata } from 'next';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://familiaeduca.com.br'),
  title: 'Família Educa — Tire dúvidas sobre seus filhos, para mães e pais | R$3 por consulta',
  description:
    'Descreva a situação com seu filho e receba orientação prática, baseada em desenvolvimento infantil e adolescente. R$3 por consulta, pago por Pix. Sem mensalidade.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Família Educa — Tire dúvidas sobre seus filhos, para mães e pais',
    description: 'R$3 por consulta, sem mensalidade. Ajuda na hora, sem esperar semanas.',
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Família Educa',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
