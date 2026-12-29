// src/motor/testes/prova/mesa-wraith21-35.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, objN, resolveTudo, conj, naZona, ate, atacaCom, fecha, alvoObj } from './ajuda';
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const cincoCores = () => ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(t => [0, t]);
const escolheJogar = (e: any, nome: string | null) => (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => nome === null ? o.a === 'nenhum' : o.a === 'jogar' && e.objs[o.id].n === nome) : -1;

// ── família "exila do topo e escolhe UMA das exiladas" (cavar ateAchar + jogar qtd 1/um: "you may cast one of them … put the other into your hand"; "choose one of them. You may play that card") ──
const IA = 'Invasion of Alara';
const comInvasao = (nome: string | null) => {
  const e = cena({ campo: cincoCores(), mao: [[0, IA]] });
  for (const n of ['Hill Giant', 'Forest', 'Divination', 'Craterhoof Behemoth']) e.por(0, n, { zona: 'grimorio' });   // topo: Craterhoof (vm 8), Divination, Forest, Hill Giant
  M.avancar(e); conj(e, IA); resolveTudo(e, escolheJogar(e, nome)); return e;
};
prova(IA, 'exila até duas não-terreno de VM ≤ 4 (Divination e Hill Giant); conjura o Hill Giant de graça, Divination vai para a mão, Craterhoof e Forest ao fundo', () => {
  const e = comInvasao('Hill Giant');
  ok(objN(e, 0, 'Hill Giant'), 'Hill Giant no campo'); ok(naZona(e, 0, 'mao').includes('Divination'), 'Divination na mão');
  const g = naZona(e, 0, 'grimorio'); igual([g.slice(0, 2).sort(), naZona(e, 0, 'exilio')], [['Craterhoof Behemoth', 'Forest'], []]);
});
prova(IA, 'sem conjurar nenhuma: uma vai para a mão e a outra ao fundo com as outras (nada fica no exílio)', () => {
  const e = comInvasao(null);
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Hill Giant'));
  igual([naZona(e, 0, 'mao').filter((n: string) => n === 'Hill Giant' || n === 'Divination').length, naZona(e, 0, 'grimorio').slice(0, 3).filter((n: string) => n !== 'Wastes').length, naZona(e, 0, 'exilio')], [1, 3, []]);
});
const JY = 'Jaya, Fiery Negotiator';
prova(JY, '−1: exila as duas do topo, escolhe uma; só essa pode ser jogada neste turno', () => {
  const e = cena({ campo: [[0, JY]] });
  for (const n of ['Grizzly Bears', 'Hill Giant']) e.por(0, n, { zona: 'grimorio' });
  const o = objN(e, 0, JY); M.avancar(e);
  const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && x.id === o.id && x.k === 1); ok(k >= 0, 'ativa −1'); M.responder(e, k);
  resolveTudo(e, (p: any) => p.tipo === 'um' ? p.ops.findIndex((x: any) => e.objs[x.id].n === 'Hill Giant') : -1);
  const ex = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]);
  igual(ex.map((x: any) => x.n).sort(), ['Grizzly Bears', 'Hill Giant']);
  igual(ex.filter((x: any) => (e.permJogar || []).some((p: any) => p.id === x.id && p.ts === x.ts)).map((x: any) => x.n), ['Hill Giant']);
});
prova('regra: cavar até achar N que batem', 'controle: o terreno e a de VM alto no caminho não contam e não ficam no exílio', () => {
  const e = comInvasao('Hill Giant'); ok(!naZona(e, 0, 'exilio').includes('Craterhoof Behemoth'));
});

// ── família "para cada oponente que (não) fez X desta forma" (repetirCada cadaOponente + se na conta das lembradas daquele oponente) ──
const GV = 'Garruk, Veiled Butcher';
const garrukMenos3 = (maos: string[][]) => {
  const e = cena({ jogs: 3, campo: [[0, GV]] });
  maos.forEach((l, k) => l.forEach(n => e.por(k + 1, n, { zona: 'mao' })));
  const o = objN(e, 0, GV); M.avancar(e); const m0 = e.jogs[0].zonas.mao.length;
  const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && x.id === o.id && x.k === 2); ok(k >= 0, 'ativa −3'); M.responder(e, k); resolveTudo(e);
  return { e, comprou: e.jogs[0].zonas.mao.length - m0 };
};
prova(GV, '−3: cada oponente descarta dois; você compra 1 por oponente que não descartou dois não-terreno (2 Forest → compra; 2 não-terreno → não)', () => {
  const { e, comprou } = garrukMenos3([['Forest', 'Forest'], ['Hill Giant', 'Divination']]);
  igual([comprou, naZona(e, 1, 'cemiterio').length, naZona(e, 2, 'cemiterio').length], [1, 2, 2]);
});
prova(GV, '−3: um terreno e um não-terreno também não são "dois não-terreno": compra; mão vazia também', () => {
  igual(garrukMenos3([['Forest', 'Hill Giant'], []]).comprou, 2);
});
prova('regra: para cada oponente que descartou (repetirCada)', 'controle: os dois descartam dois não-terreno: não compra nada', () => {
  igual(garrukMenos3([['Hill Giant', 'Divination'], ['Grizzly Bears', 'Llanowar Elves']]).comprou, 0);
});

// ── família "soma de marcadores entre permanentes" + "todas menos as N do fundo" (conta {de:{f}, o:'marcadores', marc, junta:'soma'}; cavar deixaFundo) ──
const JR = 'Jace, Reality Sculptor', JA = 'Jace, Architect of Thought';
const jaceZero = (lealRS: number, lealA: number, pode = true) => {
  const e = cena({ jogs: 3, campo: [[0, JR], [0, JA], [1, 'Hill Giant']] });
  const o = objN(e, 0, JR); o.marc.loyalty = lealRS; objN(e, 0, JA).marc.loyalty = lealA;
  const fundo1 = e.jogs[1].zonas.grimorio[0]; M.avancar(e);
  const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && x.id === o.id && x.k === 2); ok((k >= 0) === pode, 'ativa 0: ' + pode); if (k >= 0) { M.responder(e, k); resolveTudo(e); }
  return { e, fundo1 };
};
prova(JR, '0: com 25 de lealdade somada entre seus Jaces (20 + 5), exila todo o grimório de cada oponente menos a carta do fundo', () => {
  const { e, fundo1 } = jaceZero(20, 5);
  igual([e.jogs[1].zonas.grimorio, e.jogs[2].zonas.grimorio.length, e.jogs[0].zonas.grimorio.length > 1], [[fundo1], 1, true]);
  ok(e.jogs[1].zonas.exilio.length >= 29, 'exiladas');
});
prova(JR, '0: com 24 de lealdade somada não pode ser ativada (Activate only if…)', () => {
  const { e } = jaceZero(19, 5, false); igual([e.jogs[1].zonas.grimorio.length, e.jogs[1].zonas.exilio.length], [30, 0]);
});
prova('regra: conta de marcadores somados entre permanentes', 'conta só os marcadores do tipo pedido nas permanentes que batem (o Hill Giant do oponente não entra)', () => {
  const e = cena({ campo: [[0, JR], [0, JA], [1, 'Hill Giant']] }); objN(e, 0, JR).marc.loyalty = 7; objN(e, 0, JA).marc.loyalty = 4; objN(e, 1, 'Hill Giant').marc.loyalty = 9;
  igual(M.contar(e, { de: { f: { tipo: ['Planeswalker'], ctrl: 'voce', zona: 'campo' } }, o: 'marcadores', marc: 'loyalty', junta: 'soma' }, { voce: 0, lki: {} }), 11);
});

// ── família "você procura no grimório de cada jogador" (buscar quem cadaJogador + decide 'voce') ──
const jaceMenos8 = () => {
  const e = cena({ jogs: 3, campo: [[0, JA]] }); const o = objN(e, 0, JA); o.marc.loyalty = 8;
  e.por(0, 'Divination', { zona: 'grimorio' }); e.por(1, 'Hill Giant', { zona: 'grimorio' }); e.por(1, 'Grizzly Bears', { zona: 'grimorio' }); e.por(2, 'Craterhoof Behemoth', { zona: 'grimorio' });
  M.avancar(e); const quem: number[] = [];
  const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && x.id === o.id && x.k === 2); ok(k >= 0, 'ativa −8'); M.responder(e, k);
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { quem.push(p.j); const h = p.ops.findIndex((x: any) => x.id !== undefined && e.objs[x.id].n === 'Hill Giant'); if (h >= 0) return h; } return -1; }); return { e, quem };
};
prova(JA, '−8: você procura um não-terreno no grimório de cada jogador e exila; pode conjurá-los de graça neste turno', () => {
  const { e, quem } = jaceMenos8();
  const ex = [0, 1, 2].map(j => e.jogs[j].zonas.exilio.map((id: number) => e.objs[id]));
  igual(ex.map(l => l.map((x: any) => x.n)), [['Divination'], ['Hill Giant'], ['Craterhoof Behemoth']]);
  ok(quem.length > 0 && quem.every(j => j === 0), 'quem escolhe é você: ' + quem);
  ok(ex.flat().every((x: any) => (e.permJogar || []).some((p: any) => p.id === x.id && p.ts === x.ts && p.j === 0 && p.gratis)), 'pode conjurar de graça');
});
prova('regra: buscar decide voce', 'controle: buscar comum (Demonic Tutor) é escolhido por quem procura e só no próprio grimório', () => {
  const e = cena({ mao: [[0, 'Demonic Tutor']], campo: [[0, 'Swamp'], [0, 'Swamp']] }); e.por(1, 'Hill Giant', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Demonic Tutor'); resolveTudo(e); ok(!naZona(e, 0, 'mao').includes('Hill Giant'));
});

// ── família "gatilho temporário que usa o alvo da habilidade que o criou" (efeitoTemporario gat com fx {alvo:N}: herda o alvo, como o atrasado — 603.7c) ──
const jayaMenos2 = (ataca: number) => {
  const e = cena({ campo: [[0, JY], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Craterhoof Behemoth'], [1, 'Hill Giant']] });
  const o = objN(e, 0, JY), alvo = objN(e, 1, 'Craterhoof Behemoth'); M.avancar(e);
  const k = e.perg.ops.findIndex((x: any) => x.a === 'ativar' && x.id === o.id && x.k === 2); ok(k >= 0, 'ativa −2'); M.responder(e, k);
  alvoObj(e, 'Craterhoof Behemoth'); resolveTudo(e);
  if (ataca) { ate(e, 'atacar'); for (const n of ['Grizzly Bears', 'Llanowar Elves'].slice(0, ataca)) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); resolveTudo(e, semBloqueio); }
  return { e, alvo, giant: objN(e, 1, 'Hill Giant') };
};
prova(JY, '−2: atacando com duas criaturas, Jaya causa 2 de dano à criatura escolhida (e só a ela)', () => {
  const { alvo, giant } = jayaMenos2(2); igual([alvo.dano, giant.dano], [2, 0]);
});
prova(JY, '−2: atacando com uma, 1 de dano', () => { igual(jayaMenos2(1).alvo.dano, 1); });
prova('regra: gatilho temporário com alvo herdado', 'controle: sem atacar, nenhum dano', () => { igual(jayaMenos2(0).alvo.dano, 0); });

// ── reprovadas nesta rodada (motivo em planejamento/provas-falhas.md) ──
reprovada('Chocobo Camp', '{T}: Add {G}; a próxima mágica de criatura Pássaro do turno entra com um marcador +1/+1 a mais', 'falta "na próxima vez que conjurar … neste turno" dentro de habilidade de mana (efeitoTemporario proximaMagica numa habilidade deMana)', () => {});
reprovada('Lukka, Coppercoat Outcast', '+1: criaturas exiladas podem ser conjuradas enquanto você controlar um Lukka; −2: revela até uma criatura de VM maior que a exilada', 'falta permissão de jogar com prazo "enquanto você controlar X" e filtro de VM relativo ao objeto exilado pelo efeito', () => {});
prova('The Enigma Jewel', 'Locus of Enlightenment tem as habilidades ativadas das exiladas e copia as não-mana que você ativa (artesanato: mesa-wraith29-8; o jogo inteiro: mesa-wraith29-11)', () => {
  const d = M.dadoFace(M.carta('The Enigma Jewel'), 0); ok((d.est || []).some((s: any) => s.modo === 'ganhaAtivadas' && s.f && s.f.exiladaPorEste && s.ganhaUmaPorTurno), 'tem as das exiladas, uma vez por turno');
  ok((d.gat || []).some((g: any) => g.ev === 'ativa' && g.fx.some((x: any) => x.op === 'copiarHabilidade')), 'copia a ativada');
});
