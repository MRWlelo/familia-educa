import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const { nome, email, senha } = await req.json();

  if (!nome || !email || !senha) {
    return NextResponse.json({ erro: 'Preencha nome, e-mail e senha.' }, { status: 400 });
  }

  if (senha.length < 6) {
    return NextResponse.json(
      { erro: 'A senha precisa ter pelo menos 6 caracteres.' },
      { status: 400 }
    );
  }

  const usuarioExistente = await prisma.user.findUnique({ where: { email } });
  if (usuarioExistente) {
    return NextResponse.json({ erro: 'Este e-mail já está cadastrado.' }, { status: 409 });
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  const usuario = await prisma.user.create({
    data: { nome, email, senhaHash },
  });

  return NextResponse.json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
}
