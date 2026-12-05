'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';

export default function NavTopo() {
  return (
    <nav className="topo">
      <Link href="/painel" style={{ fontWeight: 700 }}>
        Família Educa
      </Link>
      <div>
        <Link href="/painel">Nova consulta</Link>
        <Link href="/painel/historico">Histórico</Link>
        <a href="#" onClick={() => signOut({ callbackUrl: '/' })}>
          Sair
        </a>
      </div>
    </nav>
  );
}
