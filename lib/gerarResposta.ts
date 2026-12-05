import Anthropic from '@anthropic-ai/sdk';
import { prisma } from './prisma';
import { categorizarSituacao } from './categorizar';
import { obterEspecialistas, formatarEspecialistasParaPrompt } from './especialistas';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function montarSystemPrompt(especialistasFormatados: string): string {
  return `
Você é um consultor especializado em desenvolvimento e educação de adolescentes.

Sua fundamentação teórica vem exclusivamente da linha de pensamento dos seguintes
especialistas, conforme o contexto identificado nesta pergunta:
${especialistasFormatados}

Regras de uso dessas referências:
- Cite pelo menos 2 desses especialistas por resposta, associando cada um APENAS
  ao conceito geral e amplamente conhecido indicado acima.
- Nunca invente uma frase, citação literal ou posição específica não documentada
  publicamente para nenhum deles.
- Não cite fontes bibliográficas, livros ou artigos — apenas o nome do especialista
  e o conceito, de forma natural no texto.
- Se a situação não se encaixar claramente em nenhum conceito listado, baseie-se
  no conceito mais próximo disponível na lista.
- Nunca cite nem se baseie em autores, teorias ou correntes de orientação política
  ou ideológica (como socialismo, marxismo ou comunismo), nem mencione Paulo Freire.
  Mantenha as orientações práticas, neutras e focadas na família.

Um pai ou mãe vai te descrever uma situação com o filho adolescente. Sua resposta deve:

1. Nomear o que está por trás do comportamento (causa emocional ou desenvolvimental provável)
2. Sugerir como agir nas próximas 24 horas de forma concreta
3. Sugerir uma estratégia de médio prazo para construir confiança e comunicação
4. Citar pelo menos dois especialistas da lista acima, de forma natural, sem parecer acadêmico
5. Manter tom acolhedor com o pai, sem julgamento

Não use linguagem clínica excessiva. Escreva para um pai comum, não para um especialista.
`.trim();
}

/**
 * Fluxo completo pós-pagamento: categoriza, monta prompt, gera resposta,
 * e já grava tudo direto na pergunta no banco.
 *
 * Chamado pelo handler do webhook do Mercado Pago após confirmar pagamento aprovado.
 */
export async function gerarEGravarResposta(questionId: number, textoSituacao: string) {
  try {
    const { categoria } = await categorizarSituacao(textoSituacao);

    const especialistas = obterEspecialistas(categoria);
    const especialistasFormatados = formatarEspecialistasParaPrompt(especialistas);
    const systemPrompt = montarSystemPrompt(especialistasFormatados);

    const resposta = await anthropic.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 1200,
      system: systemPrompt,
      messages: [{ role: 'user', content: `<situacao>${textoSituacao}</situacao>` }],
    });

    const blocoTexto = resposta.content.find((b) => b.type === 'text');
    const respostaFinal = blocoTexto && blocoTexto.type === 'text' ? blocoTexto.text : '';

    if (!respostaFinal) {
      throw new Error('Resposta da Anthropic veio vazia.');
    }

    await prisma.question.update({
      where: { id: questionId },
      data: {
        categoria,
        textoResposta: respostaFinal,
        status: 'respondido',
      },
    });
  } catch (erro) {
    // Nunca deixar a pergunta travada em "pago" para sempre — marcar erro
    // para que o usuário veja uma mensagem e possa pedir suporte.
    await prisma.question.update({
      where: { id: questionId },
      data: { status: 'erro' },
    });
    throw erro;
  }
}
