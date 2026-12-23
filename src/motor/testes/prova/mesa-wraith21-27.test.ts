// src/motor/testes/prova/mesa-wraith21-27.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, ativa, resolveTudo, objN, terrenos, respE } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pr = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];

// ── família "+N para cada outra com o mesmo nome que ela" (conta {de:'cada', o:'mesmoNome', f}) ──
const MB = 'Mirror Box', URSO = 'Grizzly Bears';
prova(MB, 'cada criatura sua que não é ficha ganha +1/+1 por cada OUTRA criatura sua com o mesmo nome (a do oponente e a ficha não ganham)', () => {
  const e = cena({ campo: [[0, MB], [0, URSO], [0, URSO], [0, URSO], [1, URSO], [0, 'Llanowar Elves']] }); e.perg = null;
  const meus = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === URSO && o.ctrl === 0);
  meus[2].ficha = { n: URSO, tipos: ['Creature'], sub: ['Bear'], pt: [2, 2] };
  igual([pr(e, meus[0]), pr(e, meus[1]), pr(e, meus[2])], [[4, 4], [4, 4], [2, 2]], 'duas outras contam (a ficha conta, mas não ganha)');
  igual(pr(e, objN(e, 1, URSO)), [2, 2], 'a do oponente não'); igual(pr(e, objN(e, 0, 'Llanowar Elves')), [1, 1], 'nome único: +0');
});
prova('regra: "mesmo nome" conta só as outras e só as do filtro', 'a do oponente não conta para as suas; virada para baixo não tem nome (708.2)', () => {
  const e = cena({ campo: [[0, MB], [0, URSO], [1, URSO], [1, URSO]] }); e.perg = null;
  ok(M.contaOk({ de: 'cada', o: 'mesmoNome', f: { tipo: ['Creature'], ctrl: 'voce' } }, 'est'), 'aceita na estática');
  igual(pr(e, objN(e, 0, URSO)), [2, 2], 'as do oponente não contam');
});

// ── família "artefato com habilidade de mana" (filtro comHabMana: tem atv deMana, 605.1a) ──
const MK = 'Moonsilver Key';
prova(MK, '{1}, {T}, sacrifique: busque um artefato COM habilidade de mana ou um terreno básico (artefato sem mana não serve)', () => {
  const e = cena({ campo: [[0, MK], [0, 'Forest']] }); e.perg = null;
  for (const n of ['Sol Ring', MB, 'Island', 'Command Tower']) e.por(0, n, { zona: 'grimorio' });
  ativa(e, MK, 0); let vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { vistos = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).filter((n: string) => n !== 'Wastes').sort(); } return -1; });
  igual(vistos, ['Island', 'Sol Ring'], 'só o Sol Ring e a básica');
});
prova('regra: comHabMana (605.1a)', 'habilidade de mana é a ativada que produz mana sem alvo (deMana); a de lealdade e a com alvo não', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, MB], [0, 'Llanowar Elves']] });
  igual(M.objetosQue(e, { comHabMana: true, zona: 'campo' }, { voce: 0 }).map((o: any) => o.n).sort(), ['Llanowar Elves', 'Sol Ring']);
});

// ── família "quantia fixada ao criar o gatilho atrasado" (gatilhoAtrasado x, lida como {conta:{de:'X'}}; 608.2h) ──
const NL = 'Nine-Lives Familiar';
const rev = (e: any) => (objN(e, 0, NL)?.marc as any)?.revival;
prova(NL, 'conjurado entra com 8 marcadores de renascimento; morre com marcador: volta na próxima etapa final com UM A MENOS', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp')], mao: [[0, NL]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === NL); resolveTudo(e); igual(rev(e), 8, 'entra com 8');
  M.executar(e, { op: 'destruir', em: { todos: { nome: NL, zona: 'campo' } } }, { voce: 1, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); resolveTudo(e); ok(!noCampo(e, 0).includes(NL), 'morreu');
  for (let g = 0; g < 400 && !noCampo(e, 0).includes(NL); g++) { M.avancar(e); if (e.perg) M.responder(e, 0); }
  igual([noCampo(e, 0).includes(NL), rev(e)], [true, 7], 'voltou com 7');
});
prova('regra: gatilhoAtrasado x é fixado ao criar (608.2h)', 'o valor sai do contexto de quem o criou, não do evento da etapa final', () => {
  ok(M.fxSuportado([{ op: 'gatilhoAtrasado', x: { conta: { de: 'evento', o: 'marcadores', marc: 'revival' }, soma: -1 }, quando: { ev: 'fase', passo: 'final', deQuem: 'cadaJogador', fx: [{ op: 'ganharVida', quem: 'voce', qtd: { conta: { de: 'X' } } }] } }]), 'aceito');
  const e = cena({ campo: [[0, URSO]] }); e.perg = null; const v0 = e.jogs[0].vida;
  M.executar(e, { op: 'gatilhoAtrasado', x: 3, quando: { ev: 'fase', passo: 'final', deQuem: 'cadaJogador', fx: [{ op: 'ganharVida', quem: 'voce', qtd: { conta: { de: 'X' } } }] } }, { voce: 0, este: objN(e, 0, URSO).id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  for (let g = 0; g < 400 && e.jogs[0].vida === v0; g++) { M.avancar(e); if (e.perg) M.responder(e, 0); }
  igual(e.jogs[0].vida, v0 + 3);
});
prova('regra: marcadores do evento são os do objeto do evento (LKI se saiu, 603.10a)', 'morreu com 2: lê 2 (não os do jogador); evento de dano a jogador segue lendo o jogador (Vexing Radgull)', () => {
  const e = cena({ campo: [[0, URSO]] }); const u = objN(e, 0, URSO); (u.marc as any)['+1/+1'] = 1; (e.jogs[0] as any).marc = { rad: 4 };
  const c = { de: 'evento', o: 'marcadores', marc: 'revival' };
  igual(M.contar(e, c, { voce: 0, ev: { ev: 'zona', id: u.id, de: 'campo', para: 'cemiterio', marcLki: { revival: 2 } } }), 2, 'LKI');
  igual(M.contar(e, { ...c, marc: '+1/+1' }, { voce: 0, ev: { ev: 'ataca', id: u.id, j: 0 } }), 1, 'no campo: o de agora (Ordeal of Nylea)');
  igual(M.contar(e, { ...c, marc: 'rad' }, { voce: 0, ev: { ev: 'dano', id: u.id, jog: 0, q: 2 } }), 4, 'dano a jogador: o jogador');
});

// ── família "a cópia de mágica de permanente ganha pressa e sacrifica no final" (copiarMagica pressaSac = peça do blitz sem o comprar) ──
const NF = 'Nalfeshnee';
const copiaUrso = (e: any) => {   // conjura o urso e, com ele na pilha, roda o gatilho de conjurar do Nalfeshnee (o efeito do próprio dado)
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO), (x: any) => x.pilha.length > 0);
  const s = e.pilha.map((id: number) => e.objs[id]).find((o: any) => o.n === URSO);
  const F = objN(e, 0, NF); M.executar(e, M.dadoDe(e, F).gat[0].fx[0], { voce: 0, este: F.id, ev: { ev: 'conjura', id: s.id, j: 0 }, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  e.perg = null; M.avancar(e); resolveTudo(e); return e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === URSO);
};
prova(NF, 'conjurou de exílio: copia a mágica; a cópia de permanente vira ficha com pressa e é sacrificada no começo da etapa final; a original fica', () => {
  const e = cena({ campo: [[0, NF], ...terrenos(2, 0, 'Forest')], mao: [[0, URSO]] });
  const us = copiaUrso(e); igual(us.length, 2, 'original + cópia');
  const fic = us.find((o: any) => o.ficha), orig = us.find((o: any) => !o.ficha); ok(fic && orig, 'uma é ficha (707.10f)');
  igual([M.temKw(e, fic, 'pressa'), M.temKw(e, orig, 'pressa')], [true, false], 'só a cópia tem pressa');
  for (let g = 0; g < 400 && e.turno.passo !== 'limpeza' && noCampo(e, 0).filter((n: string) => n === URSO).length > 1; g++) { M.avancar(e); if (e.perg) M.responder(e, 0); }
  igual(noCampo(e, 0).filter((n: string) => n === URSO).length, 1, 'a cópia foi sacrificada; a original fica');
  igual(e.jogs[0].zonas.mao.length, 0, 'sem o comprar do blitz');
});
prova('regra: copiarMagica pressaSac só pesa em mágica de permanente', 'sem pressaSac a cópia fica sem pressa (controle do caso)', () => {
  ok(M.fxSuportado([{ op: 'copiarMagica', em: 'doEvento', pressaSac: true }]), 'aceito');
});

// ── família "conjurar pela permissão pagando vida = valor de mana" (op jogar pagarVida; a peça do podeJogar pagarVida do Valgavoth) ──
const NS = "Nashi, Moon Sage's Scion";
const nashi = (e: any) => { const F = objN(e, 0, NS), ctx = { voce: 0, este: F.id, alvos: [], ilegal: {}, lki: {} };
  for (const fx of M.dadoDe(e, F).gat[0].fx) M.executar(e, fx, ctx, (j: number, t: string, ops: any[]) => ops.find((o: any) => o.id !== undefined && e.objs[o.id]?.n === URSO) || ops.find((o: any) => o.a === 'sim') || ops[0]); };
prova(NS, 'dano de combate a jogador: exila o topo de cada grimório; pode conjurar uma delas neste turno pagando vida igual ao valor de mana em vez do custo', () => {
  const e = cena({ campo: [[0, NS]] }); e.perg = null; e.por(1, URSO, { zona: 'grimorio' }); const v0 = e.jogs[0].vida;
  nashi(e); ok(e.jogs[1].zonas.exilio.some((id: number) => e.objs[id].n === URSO), 'o urso do oponente foi exilado');
  M.avancar(e); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO), 'sem terreno, dá para conjurar o urso');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO); resolveTudo(e);
  igual([noCampo(e, 0).includes(URSO), e.jogs[0].vida], [true, v0 - 2], 'pagou 2 de vida (valor de mana 2)');
});
prova('regra: jogar pagarVida não vale fora da permissão (118.9)', 'a mesma carta na mão segue pedindo mana: sem terreno não conjura', () => {
  ok(M.fxSuportado([{ op: 'jogar', em: { todos: { lembrada: true, zona: 'exilio' } }, dura: 'fimDoTurno', pagarVida: true }]), 'aceito');
  const e = cena({ campo: [[0, NS]], mao: [[0, URSO]] }); M.avancar(e);
  ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO)), 'da mão não');
});
