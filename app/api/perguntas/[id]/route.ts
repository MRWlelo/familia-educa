import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
  }

  const pergunta = await prisma.question.findUnique({
    where: { id: Number(params.id) },
  });

  if (!pergunta || pergunta.userId !== Number(session.user.id)) {
    return NextResponse.json({ erro: 'Pergunta não encontrada.' }, { status: 404 });
  }

  return NextResponse.json({
    id: pergunta.id,
    status: pergunta.status,
    textoPergunta: pergunta.textoPergunta,
    textoResposta: pergunta.textoResposta,
    categoria: pergunta.categoria,
    criadoEm: pergunta.criadoEm,
    pix:
      pergunta.status === 'pendente' && pergunta.pixCopiaCola
        ? { copiaCola: pergunta.pixCopiaCola, qrBase64: pergunta.pixQrBase64, expiraEm: pergunta.pixExpiraEm }
        : null,
  });
}
