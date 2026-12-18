// src/motor/testes/prova/mesa-falta9.test.ts — 18/12: conjurar do cemitério a carta descartada no turno (mayhem, Chameleon), dano
// excedente da luta que vira mana (The Last Agni Kai) e descarte com o valor de mana do alvo (Kozilek). O esperado vem do Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, naZona, conj, ativa, andaAte, resolveTudo, terrenos, respE } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const CH = 'Chameleon, Master of Disguise', AK = 'The Last Agni Kai', KZ = 'Kozilek, the Great Distortion';
const URSO = 'Grizzly Bears', HG = 'Hill Giant', DM = 'Colossal Dreadmaw', LO = 'Merfolk Looter';
const oferece = (e: any, a: string, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === a && e.objs[o.id].n === n); };

/** três Ilhas (não pagam os {3}{U}) e a Looter; descarta a Chameleon com ela */
const descarta = (nIlhas = 3) => {
  const e = cena({ campo: [...terrenos(nIlhas, 0, 'Island'), [0, LO]], mao: [[0, CH]] }), c = e.objs[e.jogs[0].zonas.mao[0]]; M.avancar(e);
  ok(!oferece(e, 'conjurar', CH), 'da mão custa {3}{U}'); ativa(e, LO);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id === c.id)); igual(c.zona, 'cemiterio'); return { e, c };
};
prova(CH, 'mayhem {2}{U}: descartada neste turno, é conjurada do cemitério e entra no campo sem exilar nada', () => {
  const { e, c } = descarta(); conj(e, CH); resolveTudo(e);
  igual([c.zona, c.ctrl, naZona(e, 0, 'exilio')], ['campo', 0, []]);
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Island' && e.objs[id].virada).length, 3, 'pagou {2}{U}');
});
prova(CH, 'mayhem: com duas Ilhas não dá; a que foi ao cemitério sem ser descartada não pode', () => {
  ok(!oferece(descarta(2).e, 'conjurar', CH), 'duas manas');
  const e = cena({ campo: terrenos(5, 0, 'Island') }); e.por(0, CH, { zona: 'cemiterio' }); ok(!oferece(e, 'conjurar', CH), 'não foi descartada');
});
prova(CH, 'mayhem: se sair do cemitério e voltar é outra carta; não vale no turno seguinte nem fora da fase principal', () => {
  const a = descarta(); M.mover(a.e, a.c.id, 'exilio'); M.mover(a.e, a.c.id, 'cemiterio'); a.e.perg = null; ok(!oferece(a.e, 'conjurar', CH), 'outro objeto');
  const b = descarta(); andaAte(b.e, 'final'); ok(!oferece(b.e, 'conjurar', CH), 'etapa final: criatura não');
  const d = descarta(); for (let k = 0; k < 2; k++) { andaAte(d.e, 'final'); andaAte(d.e, 'principal1'); }
  igual([d.e.turno.ativo, d.c.zona], [0, 'cemiterio']); ok(!oferece(d.e, 'conjurar', CH), 'outro turno');
});

const luta = (minha: string, dele: string, dano = 0) => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, minha], [1, dele, { obj: { dano } }]], mao: [[0, AK]] }); M.avancar(e); conj(e, AK); resolveTudo(e);
  return e;
};
const R = (e: any) => e.jogs[0].reserva.R;
prova(AK, 'o dano que passa do letal na criatura do oponente vira {R}; o dano já marcado conta', () => {
  const e = luta(DM, URSO); ok(!noCampo(e, 1).includes(URSO)); igual(R(e), 4, '6 de dano numa 2/2');
  igual(R(luta(URSO, HG, 2)), 1, '2 de dano numa 3/3 com 2 marcados');
});
prova(AK, 'dano exato ou a menos não dá mana; o excedente na SUA criatura não conta', () => {
  igual(R(luta(HG, HG)), 0, 'exato'); const e = luta(URSO, DM); igual(R(e), 0); ok(!noCampo(e, 0).includes(URSO));
});
prova(AK, 'a mana vermelha não gasta fica entre as fases até o fim do turno; a verde some', () => {
  const e = luta(DM, URSO); e.jogs[0].reserva.G = 1; e.jogs[1].reserva.R = 1;
  andaAte(e, 'principal2'); igual([R(e), e.jogs[0].reserva.G, e.jogs[1].reserva.R], [4, 0, 0]);
  andaAte(e, 'final'); igual(R(e), 4); andaAte(e, 'manutencao'); igual(R(e), 0, 'acabou o turno');
});

/** o oponente (1), no turno dele, conjura a mágica; devolve a mesa com a prioridade em você (sem nada a fazer, o motor não para: perg null) */
const contra = (magica: string, mao: string[], montanhas = 4) => {
  const e = cena({ campo: [[0, KZ], ...terrenos(montanhas, 1, 'Mountain')], mao: [...mao.map(n => [0, n]), [1, magica]] }); e.turno.ativo = 1; M.avancar(e); conj(e, magica);
  for (let g = 0; g < 20 && e.perg && !(e.perg.tipo === 'acao' && e.perg.j === 0); g++) {
    if (e.perg.tipo === 'acao') respE(e, (o: any) => o.a === 'passar');
    else M.responder(e, e.perg.tipo === 'x' ? e.perg.ops.reduce((m: number, o: any, i: number, l: any[]) => o.v > l[m].v ? i : m, 0) : M.agenteBasico()(e, e.perg));
  }
  return e;
};
const podeKZ = (e: any) => !!e.perg && oferece(e, 'ativar', KZ);
const anula = (e: any) => {
  const ops: string[] = []; ativa(e, KZ);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 9; g++) { if (e.perg.tipo === 'custo') ops.push(...e.perg.ops.map((o: any) => e.objs[o.id].n)); M.responder(e, 0); }
  resolveTudo(e); return { ops };
};
prova(KZ, 'descarta uma carta de valor 4 para anular uma mágica de valor 4', () => {
  const e = contra(HG, ['Mind Stone', HG]), { ops } = anula(e); ok(!ops.includes('Mind Stone'), 'valor 2 não paga');
  igual([naZona(e, 0, 'cemiterio'), naZona(e, 0, 'mao'), naZona(e, 1, 'cemiterio')], [[HG], ['Mind Stone'], [HG]]); ok(!noCampo(e, 1).includes(HG));
});
prova(KZ, 'sem carta do mesmo valor na mão, não pode ativar', () => {
  for (const mao of [['Mind Stone', DM], []]) {
    const e = contra(HG, mao); ok(!podeKZ(e), 'mão: ' + mao); ok(noCampo(e, 1).includes(HG), 'a mágica resolveu'); igual(naZona(e, 0, 'mao'), mao);
  }
});
prova(KZ, 'o X da mágica na pilha conta; terreno descartado vale 0', () => {
  ok(podeKZ(contra('Fireball', [HG])), 'X=3: valor 4'); ok(!podeKZ(contra('Fireball', ['Lightning Bolt'])), 'não é 1');
  const e = contra('Memnite', ['Forest']); anula(e); igual([naZona(e, 1, 'cemiterio'), naZona(e, 0, 'cemiterio')], [['Memnite'], ['Forest']]);
});
prova(KZ, 'duas mágicas na pilha: só a do valor da sua carta é alvo', () => {
  const e = cena({ campo: [[0, KZ], ...terrenos(5, 1, 'Mountain')], mao: [[0, 'Mountain'], [0, 'Lightning Bolt'], [1, HG], [1, 'Lightning Bolt']] });
  e.turno.ativo = 1; M.avancar(e); conj(e, HG); conj(e, 'Lightning Bolt');
  for (let g = 0; g < 9 && e.perg && !(e.perg.tipo === 'acao' && e.perg.j === 0); g++) M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : 0);
  anula(e); ok(noCampo(e, 1).includes(HG), 'a de valor 4 resolve'); igual(naZona(e, 1, 'cemiterio'), ['Lightning Bolt']); igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']);
});
prova(KZ, 'a IA não anula a própria mágica', () => {
  const e = cena({ campo: [[0, KZ], ...terrenos(4, 0, 'Mountain')], mao: [[0, HG], [0, HG]] }); M.avancar(e); conj(e, HG);
  const ag = M.agenteBasico(); for (let g = 0; g < 9 && e.pilha.length; g++) M.responder(e, ag(e, e.perg)); ok(noCampo(e, 0).includes(HG));
});
