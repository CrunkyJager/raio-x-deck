// src/analise/subtipos.ts — separa a direita da linha de tipo em subtipos (sem dados: usado pela análise e pelos testes do motor).
/** subtipos de duas palavras (CR 205.3m: "Time Lord" é UM tipo de criatura) */
export const SUB_COMPOSTOS = ['Time Lord'];
/** 'Time Lord Doctor' → ['Time Lord', 'Doctor']: separa a direita da linha de tipo mantendo o subtipo composto inteiro */
export function separarSubtipos(dir: string): string[] {
  const pal = dir.split(' ').filter(Boolean), out: string[] = [];
  for (let i = 0; i < pal.length; i++) { const dupla = pal[i] + ' ' + pal[i + 1]; if (SUB_COMPOSTOS.includes(dupla)) { out.push(dupla); i++; } else out.push(pal[i]); }
  return out;
}
