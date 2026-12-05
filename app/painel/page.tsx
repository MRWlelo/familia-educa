'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PainelPage() {
  const router = useRouter();
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');

    if (texto.trim().length < 10) {
      setErro('Descreva a situação com um pouco mais de detalhe.');
      return;
    }

    setCarregando(true);

    const resposta = await fetch('/api/perguntas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      setErro(dados.erro ?? 'Não foi possível criar a consulta.');
      setCarregando(false);
      return;
    }

    // Redireciona para o checkout do Mercado Pago
    window.location.href = dados.checkoutUrl;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Descreva a situação</h1>
        <p className="subtitulo">
          Conte com suas palavras o que está acontecendo com seu filho adolescente.
          Quanto mais contexto, melhor a orientação. Custo: R$ 3,00 por consulta.
        </p>

        {erro && <div className="erro">{erro}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="texto">O que está acontecendo?</label>
          <textarea
            id="texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex: meu filho de 15 anos tem se isolado no quarto, não quer mais sair com a gente e responde com grosseria quando eu pergunto o que houve..."
            required
          />

          <button type="submit" disabled={carregando}>
            {carregando ? 'Preparando pagamento...' : 'Pedir orientação — R$ 3,00'}
          </button>
        </form>
      </div>
    </div>
  );
}
