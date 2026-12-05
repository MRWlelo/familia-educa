import { NextRequest, NextResponse } from 'next/server';
import { paymentClient } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';
import { gerarEGravarResposta } from '@/lib/gerarResposta';

/**
 * O Mercado Pago pode chamar este webhook de duas formas (dependendo da
 * configuração): via query string (?type=payment&data.id=123) ou via corpo
 * JSON. Tratamos os dois casos.
 */
function extrairPaymentId(req: NextRequest, body: any): string | null {
  const { searchParams } = new URL(req.url);
  const idPorQuery = searchParams.get('data.id') ?? searchParams.get('id');
  if (idPorQuery) return idPorQuery;

  if (body?.data?.id) return String(body.data.id);
  if (body?.id) return String(body.id);

  return null;
}

export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    // Alguns eventos do Mercado Pago chegam sem corpo — segue só com query string.
  }

  const paymentId = extrairPaymentId(req, body);

  if (!paymentId) {
    // Responder 200 mesmo assim para o Mercado Pago não ficar reenviando
    // um evento que não conseguimos interpretar.
    return NextResponse.json({ ok: true, aviso: 'payment id não encontrado' });
  }

  let pagamentoMP;
  try {
    pagamentoMP = await paymentClient.get({ id: paymentId });
  } catch (erro) {
    console.error('Erro ao consultar pagamento no Mercado Pago:', erro);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const externalReference = pagamentoMP.external_reference;
  const statusMP = pagamentoMP.status; // approved | pending | rejected | ...

  if (!externalReference) {
    return NextResponse.json({ ok: true, aviso: 'sem external_reference' });
  }

  const questionId = Number(externalReference);

  const pergunta = await prisma.question.findUnique({ where: { id: questionId } });
  if (!pergunta) {
    return NextResponse.json({ ok: true, aviso: 'pergunta não encontrada' });
  }

  // Pix chega primeiro como "pending" e depois como "approved": atualiza o mesmo registro.
  const pagamentoExistente = await prisma.payment.findFirst({
    where: { mercadopagoPaymentId: String(paymentId) },
  });
  if (pagamentoExistente) {
    await prisma.payment.update({
      where: { id: pagamentoExistente.id },
      data: { status: statusMP ?? 'desconhecido', webhookPayload: pagamentoMP as unknown as object },
    });
  } else {
    await prisma.payment.create({
      data: {
        questionId: pergunta.id,
        mercadopagoPaymentId: String(paymentId),
        valor: pagamentoMP.transaction_amount ?? 0,
        status: statusMP ?? 'desconhecido',
        webhookPayload: pagamentoMP as unknown as object,
      },
    });
  }

  if (statusMP === 'approved' && pergunta.status === 'pendente') {
    await prisma.question.update({
      where: { id: pergunta.id },
      data: { status: 'pago' },
    });

    // Dispara a geração da resposta. Não usamos `await` bloqueante longo aqui
    // para responder rápido ao Mercado Pago, mas garantimos que erros sejam
    // capturados e a pergunta marcada como erro se algo falhar.
    gerarEGravarResposta(pergunta.id, pergunta.textoPergunta).catch((erro) => {
      console.error('Erro ao gerar resposta pedagógica:', erro);
    });
  }

  return NextResponse.json({ ok: true });
}

// O Mercado Pago também pode fazer verificação via GET em alguns fluxos de configuração.
export async function GET() {
  return NextResponse.json({ ok: true });
}
