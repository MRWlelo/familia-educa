'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

type StatusPergunta = 'pendente' | 'pago' | 'respondido' | 'erro';
type Pix = { copiaCola: string; qrBase64: string | null; expiraEm: string | null };

export default function AguardandoPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [status, setStatus] = useState<StatusPergunta>('pendente');
  const [pix, setPix] = useState<Pix | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [tentativas, setTentativas] = useState(0);

  useEffect(() => {
    let ativo = true;
    async function consultar() {
      const resposta = await fetch(`/api/perguntas/${id}`);
      if (!resposta.ok || !ativo) return;
      const dados = await resposta.json();
      setStatus(dados.status);
      setPix(dados.pix ?? null);
      setTentativas((t) => t + 1);
      if (dados.status === 'respondido') router.push(`/painel/resposta/${id}`);
    }
    consultar();
    const intervalo = setInterval(consultar, 3000);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [id, router]);

  async function copiar() {
    if (!pix) return;
    await navigator.clipboard.writeText(pix.copiaCola);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  const mostrandoPix = status === 'pendente' && pix;

  return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center' }}>
        {mostrandoPix ? (
          <>
            <h1>Pague com Pix</h1>
            <p className="subtitulo">Valor: R$ 3,00. Escaneie o QR Code ou copie o código no app do seu banco.</p>

            {pix.qrBase64 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`data:image/png;base64,${pix.qrBase64}`}
                alt="QR Code Pix"
                width={240}
                height={240}
                style={{ margin: '0 auto 16px', display: 'block', borderRadius: 12, border: '1px solid var(--border-soft)' }}
              />
            )}

            <label htmlFor="pix">Pix copia e cola</label>
            <input id="pix" type="text" readOnly value={pix.copiaCola} onFocus={(e) => e.currentTarget.select()} />
            <button type="button" onClick={copiar} className="btn-azul">
              {copiado ? 'Código copiado!' : 'Copiar código Pix'}
            </button>

            <p style={{ fontSize: 13, color: 'var(--faint)', marginTop: 16 }}>
              Assim que o pagamento for confirmado, sua orientação aparece aqui automaticamente.
              O código vale por 30 minutos.
            </p>
          </>
        ) : (
          <>
            <h1>Um momento...</h1>
            <p className="subtitulo">
              {status === 'pago' && 'Pagamento confirmado! Gerando sua orientação...'}
              {status === 'pendente' && 'Preparando seu Pix...'}
              {status === 'respondido' && 'Pronto! Redirecionando...'}
              {status === 'erro' && 'Algo deu errado.'}
            </p>
            {status === 'erro' && (
              <p>
                Não conseguimos concluir esta consulta. Volte ao painel e tente novamente, ou fale com o
                suporte informando o número: <strong>{id}</strong>.
              </p>
            )}
          </>
        )}

        {tentativas > 40 && status === 'pago' && (
          <p style={{ fontSize: 13, color: 'var(--faint)' }}>
            Isso está demorando mais que o esperado. Você pode voltar mais tarde e consultar o histórico.
          </p>
        )}
      </div>
    </div>
  );
}
