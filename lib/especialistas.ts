import especialistasPorCategoria from './especialistas-por-categoria.json';

export type Especialista = {
  nome: string;
  conceito: string;
};

const CATEGORIA_PADRAO = 'desenvolvimento_geral_padrao';

// Lista de chaves válidas, excluindo o campo de observação interna do JSON.
export const CATEGORIAS_VALIDAS: string[] = Object.keys(especialistasPorCategoria).filter(
  (chave) => chave !== '_observacao'
);

/**
 * Retorna a lista de especialistas de uma categoria.
 * Se a categoria não existir no JSON, cai para o fallback padrão —
 * o fluxo nunca deve quebrar por causa de uma categoria desconhecida.
 */
export function obterEspecialistas(categoria: string): Especialista[] {
  const chave = CATEGORIAS_VALIDAS.includes(categoria) ? categoria : CATEGORIA_PADRAO;
  return (especialistasPorCategoria as unknown as Record<string, Especialista[]>)[chave];
}

/**
 * Formata a lista de especialistas como texto simples para injetar no system prompt.
 */
export function formatarEspecialistasParaPrompt(especialistas: Especialista[]): string {
  return especialistas.map((e) => `- ${e.nome}: ${e.conceito}`).join('\n');
}
