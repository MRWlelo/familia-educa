import Anthropic from '@anthropic-ai/sdk';
import { CATEGORIAS_VALIDAS } from './especialistas';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const CATEGORIA_PADRAO = 'desenvolvimento_geral_padrao';

export type ResultadoCategorizacao = {
  categoria: string;
  confianca: 'alta' | 'media' | 'baixa';
  justificativa: string;
};

function montarSystemPromptCategorizacao(): string {
  const categoriasParaListar = CATEGORIAS_VALIDAS.filter((c) => c !== CATEGORIA_PADRAO);

  return `
Você é um classificador de situações parentais sobre adolescentes.

Dada a descrição de uma situação escrita por um pai ou mãe, sua única tarefa é
identificar qual categoria abaixo melhor representa o núcleo do problema:

${categoriasParaListar.join('\n')}

Se nenhuma categoria se aplicar claramente, responda "${CATEGORIA_PADRAO}".

Responda SOMENTE em JSON, sem nenhum texto antes ou depois, exatamente neste formato:
{"categoria": "<uma_das_categorias_acima>", "confianca": "alta|media|baixa", "justificativa": "<uma frase curta>"}
`.trim();
}

function extrairJsonDoTexto(texto: string): ResultadoCategorizacao | null {
  const textoLimpo = texto.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(textoLimpo) as ResultadoCategorizacao;
  } catch {
    return null;
  }
}

function fallback(justificativa: string): ResultadoCategorizacao {
  return {
    categoria: CATEGORIA_PADRAO,
    confianca: 'baixa',
    justificativa,
  };
}

/**
 * Primeiro call à Anthropic: classifica a situação em uma categoria pré-definida.
 * Usa Haiku por ser rápido e barato — essa etapa não precisa de profundidade,
 * só precisa acertar a categoria.
 *
 * Nunca lança erro para o chamador: em qualquer falha (parsing, categoria
 * desconhecida, resposta vazia), retorna o fallback "desenvolvimento_geral_padrao"
 * para que o fluxo de pagamento -> resposta nunca trave.
 */
export async function categorizarSituacao(
  textoSituacao: string
): Promise<ResultadoCategorizacao> {
  let resposta;

  try {
    resposta = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: montarSystemPromptCategorizacao(),
      messages: [{ role: 'user', content: `<situacao>${textoSituacao}</situacao>` }],
    });
  } catch (erro) {
    return fallback('Falha na chamada à API da Anthropic durante a categorização.');
  }

  const blocoTexto = resposta.content.find((b) => b.type === 'text');
  if (!blocoTexto || blocoTexto.type !== 'text') {
    return fallback('Resposta de categorização não trouxe bloco de texto.');
  }

  const json = extrairJsonDoTexto(blocoTexto.text);
  if (!json || !CATEGORIAS_VALIDAS.includes(json.categoria)) {
    return fallback('Categoria retornada não reconhecida ou JSON malformado.');
  }

  return json;
}
