'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type ItemHistorico = {
  id: number;
  textoPergunta: string;
  status: string;
  categoria: string | null;
  criadoEm: string;
};

const rotulosStatus: Record<string, string> = {
  pendente: 'Aguardando pagamento',
  pago: 'Gerando resposta',
  respondido: 'Respondido',
  erro: 'Erro',
};

export default function HistoricoPage() {
  const [itens, setItens] = useState<ItemHistorico[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    fetch('/api/perguntas/historico')
      .then((r) => r.json())
      .then(setItens)
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h1>Histórico de consultas</h1>

        {carregando && <p className="subtitulo">Carregando...</p>}

        {!carregando && itens.length === 0 && (
          <p className="subtitulo">
            Você ainda não fez nenhuma consulta. <Link href="/painel">Fazer a primeira</Link>
          </p>
        )}

        {itens.map((item) => {
          const link =
            item.status === 'respondido'
              ? `/painel/resposta/${item.id}`
              : `/painel/aguardando/${item.id}`;

          return (
            <div key={item.id} className="historico-item">
              <Link href={link} style={{ color: 'var(--foreground)', textDecoration: 'none' }}>
                <strong>
                  {item.textoPergunta.length > 90
                    ? item.textoPergunta.slice(0, 90) + '...'
                    : item.textoPergunta}
                </strong>
                <span className={`status-badge status-${item.status}`}>
                  {rotulosStatus[item.status] ?? item.status}
                </span>
                <div style={{ fontSize: 13, color: 'var(--faint)', marginTop: 4 }}>
                  {new Date(item.criadoEm).toLocaleDateString('pt-BR')}
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
