'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

type Pergunta = {
  id: number;
  status: string;
  textoPergunta: string;
  textoResposta: string | null;
  categoria: string | null;
};

export default function RespostaPage() {
  const params = useParams();
  const id = params.id as string;
  const [pergunta, setPergunta] = useState<Pergunta | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    fetch(`/api/perguntas/${id}`)
      .then((r) => r.json())
      .then(setPergunta)
      .finally(() => setCarregando(false));
  }, [id]);

  if (carregando) {
    return (
      <div className="container">
        <div className="card">Carregando...</div>
      </div>
    );
  }

  if (!pergunta || pergunta.status !== 'respondido') {
    return (
      <div className="container">
        <div className="card">
          <h1>Consulta ainda não disponível</h1>
          <p className="subtitulo">
            Esta consulta ainda não tem uma resposta pronta.{' '}
            <Link href={`/painel/aguardando/${id}`}>Voltar para acompanhar</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Situação descrita</h2>
        <p className="subtitulo" style={{ fontStyle: 'italic' }}>
          {pergunta.textoPergunta}
        </p>

        <h1>Sua orientação</h1>
        <div className="resposta-texto">{pergunta.textoResposta}</div>

        <p className="link-secundario">
          <Link href="/painel">Fazer uma nova consulta</Link>
        </p>
      </div>
    </div>
  );
}
