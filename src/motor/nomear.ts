// src/motor/nomear.ts — "choose a card name" (CR 201.3): as opções de nome ao entrar (Pithing Needle). O jogador pode dizer
// qualquer nome de carta; o motor oferece os que importam na partida: objetos com habilidade ativada que não é de mana.
// A ordem já é a recomendada (o agente básico pega a primeira): do oponente no campo, depois o maior valor de mana;
// sem nada do oponente, um nome inofensivo (Island) vem antes dos seus.
import { M, type Estado, type Obj } from './nucleo';

const temAtivadaSemMana = (e: Estado, o: Obj) => M.atvDe(e, o).some((a: any) => !a.deMana);

/** opções de nome para quem escolhe (j): [{ a: 'nome', v }] sem repetir nome */
export function opcoesDeNome(e: Estado, j: number) {
  const peso = new Map<string, number>([['Island', 0]]);   // nome inofensivo (só tem habilidade de mana), antes dos seus
  for (const o of Object.values<Obj>(e.objs)) {
    if (o.hab || o.zona === 'fora' || M.viradaBaixo(o) || !temAtivadaSemMana(e, o)) continue;   // virada para baixo não tem nome (708.2a)
    const d = M.dadoDe(e, o), alheio = o.ctrl !== j && o.dono !== j;
    const p = alheio ? 100 + (o.zona === 'campo' ? 100 : 0) + (d.vm || 0) : -1 - (d.vm || 0);
    peso.set(o.n, Math.max(peso.get(o.n) ?? -99, p));
  }
  return [...peso].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([v]) => ({ a: 'nome', v }));
}
// "choose a card name" na resolução (Demonic Consultation): a lista finita e útil são os nomes do seu grimório, maior valor de mana primeiro
M.nomesDoGrimorio = (e: Estado, j: number) => { const vm = new Map<string, number>();
  for (const id of e.jogs[j].zonas.grimorio) vm.set(e.objs[id].n, M.dadoDe(e, e.objs[id]).vm || 0);
  return [...vm].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([v]) => ({ a: 'nome', v })); };
