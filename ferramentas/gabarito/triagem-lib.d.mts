// tipos de triagem-lib.mjs (T36) para o teste em src/reportar.test.ts
export type CorrecaoLida = { id?: string; em?: string; versao: string; alvo: 'plano' | 'troca' | 'funcao'; item: string; disse: string; esperava: string; cmds: string[]; lista: string[] };
export function lerCorrecao(r: { id?: string; em?: string; versao?: string; texto?: string; registro?: string }): CorrecaoLida | null;
export function agrupar(cs: CorrecaoLida[]): Record<string, [string, CorrecaoLida[]][]>;
