import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { preferenceClient, PRECO_CONSULTA } from '@/lib/mercadopago';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
  }

  const { texto } = await req.json();
  if (!texto || texto.trim().length < 10) {
    return NextResponse.json(
      { erro: 'Descreva a situação com um pouco mais de detalhe.' },
      { status: 400 }
    );
  }

  const pergunta = await prisma.question.create({
    data: {
      userId: Number(session.user.id),
      textoPergunta: texto.trim(),
      status: 'pendente',
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL as string;

  const preferencia = await preferenceClient.create({
    body: {
      items: [
        {
          id: String(pergunta.id),
          title: 'Consulta de orientação parental',
          quantity: 1,
          unit_price: PRECO_CONSULTA,
          currency_id: 'BRL',
        },
      ],
      external_reference: String(pergunta.id),
      notification_url: `${baseUrl}/api/webhooks/mercadopago`,
      back_urls: {
        success: `${baseUrl}/painel/aguardando/${pergunta.id}`,
        pending: `${baseUrl}/painel/aguardando/${pergunta.id}`,
        failure: `${baseUrl}/painel`,
      },
      auto_return: 'approved',
    },
  });

  return NextResponse.json({
    questionId: pergunta.id,
    checkoutUrl: preferencia.init_point,
  });
}
