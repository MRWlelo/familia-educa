'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

type StatusPergunta = 'pendente' | 'pago' | 'respondido' | 'erro';

export default function AguardandoPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [status, setStatus] = useState<StatusPergunta>('pendente');
  const [tentativas, setTentativas] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(async () => {
      const resposta = await fetch(`/api/perguntas/${id}`);
      if (!resposta.ok) return;

      const dados = await resposta.json();
      setStatus(dados.status);
      setTentativas((t) => t + 1);

      if (dados.status === 'respondido') {
        clearInterval(intervalo);
        router.push(`/painel/resposta/${id}`);
      }
    }, 3000);

    return () => clearInterval(intervalo);
  }, [id, router]);

  const mensagens: Record<StatusPergunta, string> = {
    pendente: 'Aguardando confirmação do pagamento...',
    pago: 'Pagamento confirmado! Gerando sua orientação...',
    respondido: 'Pronto! Redirecionando...',
    erro: 'Algo deu errado ao gerar sua orientação.',
  };

  return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center' }}>
        <h1>Um momento...</h1>
        <p className="subtitulo">{mensagens[status]}</p>

        {status === 'erro' && (
          <p>
            Não conseguimos gerar sua orientação desta vez. Entre em contato com o suporte
            informando o número da consulta: <strong>{id}</strong>.
          </p>
        )}

        {tentativas > 40 && status !== 'erro' && status !== 'respondido' && (
          <p style={{ fontSize: 13, color: 'var(--faint)' }}>
            Isso está demorando mais que o esperado. Se preferir, você pode voltar mais tarde
            e consultar o histórico.
          </p>
        )}
      </div>
    </div>
  );
}
