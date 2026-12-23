// src/motor/ia/terreno-basico.ts — a IA no "choose a basic land type" ao entrar (205.3i; Multiversal Passage, op escolher o 'tipoTerreno'):
// o tipo cuja cor as suas cartas fora do campo mais pedem no custo; fora da sua identidade de cor vale -1.
import { M, type Estado } from '../nucleo';

const COR_DO_TIPO: Record<string, string> = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' };

M.pesarTipoTerreno = (e: Estado, j: number, tipo: string): number => {
  const cor = COR_DO_TIPO[tipo]; if (!cor || !(e.jogs[j].ci || 'WUBRG').includes(cor)) return -1;
  let soma = 0;
  for (const x of Object.values<any>(e.objs)) {
    if (x.dono !== j || x.hab || x.zona === 'campo') continue;
    soma += ((M.dadoDe(e, x).custo || {}).p || []).filter((sim: string) => sim.includes(cor)).length;
  }
  return soma;
};
