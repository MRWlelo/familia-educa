import Link from 'next/link';

const faq = [
  ['Quanto custa?', 'R$3 por consulta, pago por Pix. Não há mensalidade nem assinatura.'],
  ['Substitui um psicólogo?', 'Não. O Família Educa oferece orientação educativa e não substitui avaliação de psicólogo, pediatra ou outro profissional.'],
  ['Em quanto tempo recebo a orientação?', 'Logo após a confirmação do pagamento, em minutos.'],
  ['Meus dados ficam seguros?', 'Sim. Tratamos os dados conforme a LGPD e usamos só para gerar a sua orientação.'],
];

const jsonLd = [
  { '@context': 'https://schema.org', '@type': 'Organization', name: 'Família Educa', url: 'https://familiaeduca.com.br' },
  {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Consulta de orientação Família Educa',
    offers: { '@type': 'Offer', price: '3.00', priceCurrency: 'BRL', availability: 'https://schema.org/InStock' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

export default function LandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="topo">
        <Link href="/" style={{ fontWeight: 600 }}>Família Educa</Link>
        <div>
          <Link href="/login">Entrar</Link>
        </div>
      </nav>

      <header className="hero secao">
        <div className="wrap">
          <span className="selo">R$3 por consulta · sem mensalidade</span>
          <h1>Seu filho trancou a porta? Saiba o que fazer agora.</h1>
          <p>
            Descreva a situação e receba, em minutos, um caminho prático: o que está por trás do
            comportamento, como agir hoje e como construir algo mais sólido. Ajuda na hora, sem
            esperar semanas.
          </p>
          <div className="acoes">
            <Link href="/cadastro" className="btn btn-azul btn-auto">Fazer minha consulta</Link>
            <a href="#como-funciona" className="btn btn-contorno btn-auto">Como funciona</a>
          </div>
        </div>
      </header>

      <section className="secao secao-clara">
        <div className="wrap">
          <h2>20 opiniões. 0 respostas.</h2>
          <p className="intro">
            Você pergunta no grupo da família e recebe conselhos que se contradizem. O terapeuta só
            tem horário daqui a semanas. O curso tem 20 horas. O livro, você nem sabe qual capítulo abrir.
          </p>
        </div>
      </section>

      <section id="como-funciona" className="secao secao-clara fundo-surface">
        <div className="wrap">
          <h2>Como funciona</h2>
          <p className="intro">Três passos, sem cadastro complicado.</p>
          <div className="grid grid-3">
            <div className="card"><span className="num">01</span><h3>Descreva</h3><p>Conte em poucas frases o que está acontecendo com seu filho.</p></div>
            <div className="card"><span className="num">02</span><h3>Pague R$3</h3><p>Pix, cartão ou boleto, em poucos segundos.</p></div>
            <div className="card"><span className="num">03</span><h3>Receba a orientação</h3><p>Um caminho estruturado e personalizado, fundamentado em especialistas reconhecidos.</p></div>
          </div>
        </div>
      </section>

      <section className="secao secao-clara fundo-warm">
        <div className="wrap">
          <h2>Preço transparente</h2>
          <p className="preco">R$3</p>
          <p className="intro" style={{ marginTop: 12 }}>por consulta. Sem mensalidade. Você paga só quando precisar.</p>
          <Link href="/cadastro" className="btn btn-azul btn-auto">Começar agora</Link>
        </div>
      </section>

      <section className="secao secao-clara">
        <div className="wrap faq">
          <h2>Perguntas frequentes</h2>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="rodape">
        <div className="wrap">
          <p style={{ margin: 0 }}>
            O Família Educa oferece orientação educativa e não substitui avaliação de psicólogo,
            pediatra ou outro profissional. Em situação de risco, ligue 188 (CVV), 192 (SAMU) ou 100.
          </p>
          <p style={{ margin: '12px 0 0' }}>© Família Educa · familiaeduca.com.br · <Link href="/login">Entrar</Link></p>
        </div>
      </footer>
    </>
  );
}
