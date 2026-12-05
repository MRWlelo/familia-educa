'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    const respostaCadastro = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha }),
    });

    const dados = await respostaCadastro.json();

    if (!respostaCadastro.ok) {
      setErro(dados.erro ?? 'Erro ao criar conta.');
      setCarregando(false);
      return;
    }

    const resultadoLogin = await signIn('credentials', {
      email,
      senha,
      redirect: false,
    });

    setCarregando(false);

    if (resultadoLogin?.error) {
      setErro('Conta criada, mas houve um erro ao entrar. Tente fazer login manualmente.');
      return;
    }

    router.push('/painel');
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Criar conta</h1>
        <p className="subtitulo">Leva menos de um minuto.</p>

        {erro && <div className="erro">{erro}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />

          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            minLength={6}
            required
          />

          <button type="submit" disabled={carregando}>
            {carregando ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="link-secundario">
          Já tem conta? <Link href="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
