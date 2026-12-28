// src/motor/pilha/entre-alvos.ts — parte de pilha/escolher.ts (28/12): vínculo entre os alvos de uma mesma mágica/habilidade.
import { M, type AlvoEscolhido, type Estado } from '../nucleo';
// o jogador do alvo: o controlador no campo, o dono nas outras zonas
export const jogDoAlvo = (e: Estado, x: AlvoEscolhido) => x.jog !== undefined ? x.jog : e.objs[x.o!].zona === 'campo' ? e.objs[x.o!].ctrl : e.objs[x.o!].dono;
// 608.2b entre alvos: doJogadorDe (o jogador do alvo N mudou → este fica ilegal) e juntoDe ("if both targets are still
// legal": um ilegal derruba o outro). Marca em ilegal e devolve quantos legais caíram agora (Goblin Welder)
M.ilegaisEntreAlvos = (e: Estado, defs: any[], alvos: AlvoEscolhido[][], ilegal: Record<string, boolean>) => {
  let caiu = 0; const marca = (i: number) => (alvos[i] || []).forEach((_x, k) => { if (!ilegal[i + ':' + k]) { ilegal[i + ':' + k] = true; caiu++; } });
  defs.forEach((a, i) => {
    if (!a || a.doJogadorDe === undefined) return; const r = (alvos[a.doJogadorDe] || [])[0];
    const caiR = !r || ilegal[a.doJogadorDe + ':0'] || !vivo(e, r);
    (alvos[i] || []).forEach((x, k) => {
      if (!ilegal[i + ':' + k] && (caiR || !vivo(e, x) || jogDoAlvo(e, x) !== jogDoAlvo(e, r!))) { ilegal[i + ':' + k] = true; caiu++; }
    });
  });
  defs.forEach((a, i) => {
    if (!a || a.juntoDe === undefined) return; const n = a.juntoDe, ruim = (j: number) => (alvos[j] || []).some((_x, k) => ilegal[j + ':' + k]);
    if (ruim(i) || ruim(n)) { marca(i); marca(n); }
  });
  return caiu;
};
const vivo = (e: Estado, x: AlvoEscolhido) => x.jog !== undefined || (!!e.objs[x.o!] && e.objs[x.o!].ts === x.ts);
