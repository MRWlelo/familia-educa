import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { paymentClient, PRECO_CONSULTA } from '@/lib/mercadopago';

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
  const expira = new Date(Date.now() + 30 * 60 * 1000);

  try {
    const pagamento = await paymentClient.create({
      body: {
        transaction_amount: PRECO_CONSULTA,
        description: 'Consulta de orientação parental',
        payment_method_id: 'pix',
        payer: { email: session.user.email as string },
        external_reference: String(pergunta.id),
        notification_url: `${baseUrl}/api/webhooks/mercadopago`,
        date_of_expiration: expira.toISOString().replace('Z', '-00:00'),
      },
      requestOptions: { idempotencyKey: `pergunta-${pergunta.id}` },
    });

    const dados = pagamento.point_of_interaction?.transaction_data;
    if (!dados?.qr_code) throw new Error('Mercado Pago não retornou o Pix.');

    await prisma.question.update({
      where: { id: pergunta.id },
      data: {
        pixCopiaCola: dados.qr_code,
        pixQrBase64: dados.qr_code_base64 ?? null,
        pixExpiraEm: expira,
      },
    });

    return NextResponse.json({ questionId: pergunta.id });
  } catch (erro) {
    console.error('Erro ao gerar Pix:', erro);
    await prisma.question.update({ where: { id: pergunta.id }, data: { status: 'erro' } });
    return NextResponse.json({ erro: 'Não foi possível gerar o Pix. Tente novamente.' }, { status: 502 });
  }
}
