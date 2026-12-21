// src/motor/testes/prova/mesa-wraith21-17.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, ativa, resolveTudo, objN } from './ajuda';
import { custoFisicoOk } from '../../pilha/custos';
import { escolherCustoFisico } from '../../pilha/pagar';
const cena = (cfg?: any): any => cenaBase(cfg);
const mira = (e: any, f: (o: any) => boolean) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && f(o)) : -1;

// ── família "target player or planeswalker … that player or that planeswalker's controller controls" (filtro ctrl 'alvo' lê o controlador do objeto mirado por alvo com jog) ──
const CP = 'Chandra, Pyrogenius';
prova(CP, '−10: 6 no planeswalker alvo e 6 em cada criatura do controlador dele; o jogador não leva', () => {
  const e = cena({ campo: [[0, CP], [1, 'Liliana, the Necromancer'], [1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] }); e.perg = null;
  objN(e, 0, CP).marc.loyalty = 10; const L = objN(e, 1, 'Liliana, the Necromancer');
  ativa(e, CP, 2); resolveTudo(e, mira(e, (o: any) => o.o === L.id));
  igual([noCampo(e, 1), noCampo(e, 0).includes('Grizzly Bears'), e.jogs[1].vida], [[], true, 40], 'Liliana e Dreadmaw morrem; o urso seu fica');
});
prova(CP, 'controle: −10 num jogador: 6 nele e 6 em cada criatura dele', () => {
  const e = cena({ campo: [[0, CP], [1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] }); e.perg = null; objN(e, 0, CP).marc.loyalty = 10;
  ativa(e, CP, 2); resolveTudo(e, mira(e, (o: any) => o.jog === 1));
  igual([noCampo(e, 1), noCampo(e, 0).includes('Grizzly Bears'), e.jogs[1].vida], [[], true, 34]);
});
prova('Chandra Nalaar', '+1: 1 de dano no jogador ou planeswalker alvo', () => {
  const e = cena({ campo: [[0, 'Chandra Nalaar'], [1, 'Liliana, the Necromancer']] }); e.perg = null; const L = objN(e, 1, 'Liliana, the Necromancer');
  ativa(e, 'Chandra Nalaar', 0); resolveTudo(e, mira(e, (o: any) => o.o === L.id)); igual([L.marc.loyalty, e.jogs[1].vida], [3, 40]);
});
prova('regra: "that player or that planeswalker\'s controller" (ctrl alvo)', 'só o alvo de jogador-ou-objeto conta o controlador; alvo de criatura comum não', () => {
  const e = cena({ campo: [[1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] }); const D = objN(e, 1, 'Colossal Dreadmaw'), B = objN(e, 0, 'Grizzly Bears');
  const f = { tipo: ['Creature'], ctrl: 'alvo', zona: 'campo' };
  const ctx = (def: any) => ({ voce: 0, alvos: [[{ o: D.id, ts: D.ts }]], defAlvos: [def], ilegal: {} });
  igual([M.bate(e, D, f, ctx({ f: { tipo: ['Planeswalker'] }, jog: 'jogador' })), M.bate(e, B, f, ctx({ f: { tipo: ['Planeswalker'] }, jog: 'jogador' }))], [true, false]);
  ok(!M.bate(e, D, f, ctx({ f: { tipo: ['Creature'] } })), 'alvo sem jog: não');
});

// ── família "Sacrifice all … you control" como CUSTO (custo sacrificar.todos: todas as que batem, sem escolha, pode ser zero) ──
const TU = 'Tomb of Urami';
prova(TU, '{2}{B}{B}, {T}, sacrificar todos os seus terrenos: ficha Urami 5/5 voadora; os terrenos vão ao cemitério antes de resolver', () => {
  const e = cena({ campo: [[0, TU], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Forest'], [0, 'Grizzly Bears'], [1, 'Swamp']] }); e.perg = null;
  ativa(e, TU, 0); resolveTudo(e); igual([noCampo(e, 0).sort(), noCampo(e, 1)], [['Grizzly Bears', 'Urami'], ['Swamp']]);
  igual(e.jogs[0].zonas.cemiterio.length, 6, 'os 6 terrenos (a Tomb também)');
});
prova('regra: "sacrifice all" como custo (601.2h, 118.3)', 'sem escolha e não depende de quantas: com zero permanentes do tipo o custo também se paga', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.perg = null; const c = { sacrificar: { f: { tipo: ['Artifact'] }, todos: true } };
  ok(M.custoSuportado(c), 'aceito'); ok(custoFisicoOk(e, 0, null, c), 'zero artefatos: paga');
  const esc = escolherCustoFisico(e, 0, { sacrificar: { f: { tipo: ['Creature'] }, todos: true } }, null as any, null as any, ((() => { throw new Error('não pergunta'); }) as any));
  igual(esc.sac.length, 2, 'as duas, sem perguntar');
});
