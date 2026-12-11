// src/motor/fx/paradigma.ts — paradigma (CR 702.192a): ao resolver, a mágica vai para o exílio; na 1ª vez que uma mágica
// sua com esse nome resolve, nasce um gatilho atrasado que se repete (sempre: true) em cada primeira fase principal sua,
// pelo resto do jogo: uma cópia da exilada que você pode conjurar de graça. pilha.ts chama M.exilaParadigma numa linha.
import { M, type Estado, type Obj } from '../nucleo';

const GAT_PARADIGMA = { ev: 'fase', passo: 'principal1', deQuem: 'voce', proximoTurno: true,
  fx: [{ op: 'jogar', em: 'anterior', copia: true, gratis: true, talvez: true }] };

/** ao sair da pilha: resolveu e tem paradigma → exílio (a cópia já sumiu antes, 707.10a); true se tratou */
M.exilaParadigma = (e: Estado, o: Obj, ctrl: number, resolveu: boolean) => {
  if (!resolveu || !M.temKw(e, o, 'paradigma')) return false;
  M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (paradigma)');
  const ja = e.paradigmas || (e.paradigmas = {}), chave = ctrl + '|' + o.n;   // uma repetição por jogador e nome
  if (ja[chave]) return true;
  ja[chave] = true;
  const mem = { movidos: [{ id: o.id, ts: e.objs[o.id].ts }] };
  (e.atras || (e.atras = [])).push({ g: GAT_PARADIGMA, ctrl, fonte: o.id, n: o.n, t: e.turno.n, lki: null, sempre: true, mem });
  return true;
};
