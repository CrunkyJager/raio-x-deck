// src/motor/pilha/convocar.ts — convocar (CR 702.51a): qual criatura virada paga qual símbolo. Saiu de custos.ts (teto
// de tamanho) na família "convocar depende da ordem" (WRAITHSEER nuvem 17/12): o plano pegava as criaturas na ordem
// do campo e cada uma pagava a primeira cor que servia, sem tentar outra combinação — Wall of Omens {1}{W} com
// [Urso, Hill Giant, Serra Angel] não fechava (Urso no {1}, Giant sem o que pagar), com o Anjo antes fechava.
import { M, type Custo, type Estado, type Obj } from '../nucleo';

/** as criaturas na ordem de usar, cada uma com o símbolo colorido que paga (null = paga {1}). Emparelhamento máximo
 *  entre os símbolos de cor do custo e as criaturas daquela cor (caminho aumentante), na preferência de `ordem`
 *  (as que não dão mana antes); as que pagam cor vêm primeiro, depois as que só pagam o genérico. */
export function ordemConvocar(e: Estado, custo: Custo, ordem: Obj[]): { o: Obj; cor: string | null }[] {
  const simb: string[] = (custo.p || []).filter((k: string) => k.length === 1 && 'WUBRG'.includes(k));
  const cores = ordem.map(o => M.dadoDe(e, o).cores || '');
  const paga = new Map<number, number>();                     // criatura (índice em ordem) → símbolo
  const tenta = (s: number, vistas: Set<number>): boolean => {
    for (let i = 0; i < ordem.length; i++) {
      if (vistas.has(i) || !cores[i].includes(simb[s])) continue;
      vistas.add(i);
      const outro = paga.get(i);
      if (outro === undefined || tenta(outro, vistas)) { paga.set(i, s); return true; }
    }
    return false;
  };
  for (let s = 0; s < simb.length; s++) tenta(s, new Set());
  const idx = ordem.map((_, i) => i);
  return [...idx.filter(i => paga.has(i)).map(i => ({ o: ordem[i], cor: simb[paga.get(i)!] })),
    ...idx.filter(i => !paga.has(i)).map(i => ({ o: ordem[i], cor: null }))];
}
