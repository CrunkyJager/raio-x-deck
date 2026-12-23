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
// nomesDe 'oponentes' (escolher o: 'nome'): "your opponents can't cast spells with the chosen name" (Failure): os nomes das mágicas
// (não terreno) que os oponentes possuem, em qualquer zona; o que mais se repete primeiro (o agente pega a 1ª). Sem nenhuma: o grimório.
M.nomesDosOponentes = (e: Estado, j: number) => { const n = new Map<string, number>();
  for (const o of Object.values<Obj>(e.objs)) if (!o.hab && o.dono !== j && o.zona !== 'fora' && !M.temTipo(e, o, 'Land')) n.set(o.n, (n.get(o.n) || 0) + 1);
  return n.size ? [...n].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([v]) => ({ a: 'nome', v })) : M.nomesDoGrimorio(e, j); };
// efeito temporário com f.nome 'escolhido' (611.2: o nome é fixado ao criar; não há permanente que o guarde): troca pelo nome do ctx.escolha
M.fixarNome = (e: Estado, s: any, ctx: any) => !s.f || s.f.nome !== 'escolhido' ? s
  : { ...s, f: { ...s.f, nome: (ctx.escolha && ctx.escolha.nome) || ((e.objs[ctx.este] || {}).escolha || {}).nome || '\u0000' } };
