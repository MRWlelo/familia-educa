import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
  }

  const perguntas = await prisma.question.findMany({
    where: { userId: Number(session.user.id) },
    orderBy: { criadoEm: 'desc' },
    select: {
      id: true,
      textoPergunta: true,
      status: true,
      categoria: true,
      criadoEm: true,
    },
  });

  return NextResponse.json(perguntas);
}
