// src/motor/testes/prova/mesa-wraith21-39.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, respE, resolveTudo, alvoJog, alvoObj, reprovada } from './ajuda';

// ── família exceção condicional na cópia (707.9b: kwSeFalta = "has [kw] if that creature doesn't have [kw]") ──
const FD = 'Flesh Duplicate';
const copiaDe = (alvo: string) => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [1, alvo]], mao: [[0, FD]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FD); resolveTudo(e);
  const c: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'a cópia está no campo'); return { e, c };
};
const desaparecer = (e: any, c: any) => M.kwDe(e, c).filter((x: any) => x.k === 'desaparecer').map((x: any) => x.n);
prova(FD, 'copia o Hill Giant (sem vanishing): a cópia 3/3 tem desaparecer 3 e entra com 3 marcadores de tempo', () => {
  const { e, c } = copiaDe('Hill Giant');
  igual([c.n === FD, M.poder(e, c), desaparecer(e, c), c.marc.time || 0], [true, 3, [3], 3]);
});
prova(FD, 'controle: copia a Dreamtide Whale (já tem vanishing 2): fica só com desaparecer 2 e 2 marcadores', () => {
  const { e, c } = copiaDe('Dreamtide Whale');
  igual([desaparecer(e, c), c.marc.time || 0], [[2], 2]);
});
prova('regra: exceção condicional na cópia (707.9b, kwSeFalta)', 'comExceto soma a palavra-chave só se a base não tem a mesma', () => {
  const com = M.comExceto({ n: 'X', kw: [{ k: 'voar' }] } as any, { kwSeFalta: [{ k: 'voar' }, { k: 'desaparecer', n: 3 }] });
  igual(com.kw, [{ k: 'voar' }, { k: 'desaparecer', n: 3 }]);
});

// ── família quantidade que lê o que o custo pagou na mana com escolha (contagem de 'exiladasCusto'/'sacrificadas', 605.3a, 608.2h) ──
const FC = 'Food Chain';
const restrita = (e: any) => (e.jogs[0].restrita || []).map((r: any) => Object.entries(r.m).filter(([, v]: any) => v > 0));
const comida = (exila: string) => {
  const e = cena({ campo: [[0, FC], [0, 'Hill Giant'], [0, 'Llanowar Elves']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === FC && o.escolha === 4);   // a 5ª cor (G)
  respE(e, (o: any) => o.a === 'exilar' && e.objs[o.id].n === exila); return e;
};
prova(FC, 'exila o Hill Giant (VM 4): adiciona 5 mana de uma cor, só para mágicas de criatura; o Giant vai ao exílio', () => {
  const e = comida('Hill Giant');
  igual(restrita(e), [[['G', 5]]]); ok(e.jogs[0].zonas.exilio.some((id: number) => e.objs[id].n === 'Hill Giant'), 'exilado');
});
prova(FC, 'controle: exila o Llanowar Elves (VM 1): só 2 mana', () => { igual(restrita(comida('Llanowar Elves')), [[['G', 2]]]); });
prova('regra: quantidade que lê o custo pago na mana (605.3a, 608.2h)', 'sem nada pago a contagem de exiladasCusto dá 0', () => {
  const e = cena({ campo: [[0, FC]] });
  const q = { conta: { de: 'exiladasCusto', o: 'vm', junta: 'soma' }, soma: 1 };
  igual([M.qtd(e, q, { voce: 0 }), M.qtd(e, q, { voce: 0, exi: [{ vm: 6 }] })], [1, 7]);
});

// ── família evento "destrancou totalmente uma Room" (709.5: gatilho destrancaTotal, a última porta trancada destrancada por você) ──
const ET = 'Entity Tracker', FR = 'Funeral Room';
const comSala = () => {
  const e = cena({ campo: [[0, ET], ...Array(11).fill(0).map(() => [0, 'Swamp'])], mao: [[0, FR]] }); e.pend = [];
  const fr = e.jogs[0].zonas.mao[0]; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === fr && o.face === 'esq'); resolveTudo(e);
  return { e, fr };
};
prova(ET, 'a Room (encantamento) entra: compra 1; destrancar a outra porta (agora totalmente destrancada): compra mais 1', () => {
  const { e, fr } = comSala(); igual(e.jogs[0].zonas.mao.length, 1, 'comprou ao entrar o encantamento');
  M.avancar(e); respE(e, (o: any) => o.a === 'destrancar' && o.id === fr && o.porta === 'd'); resolveTudo(e);
  ok(e.objs[fr].portas.e && e.objs[fr].portas.d, 'as duas destrancadas'); igual(e.jogs[0].zonas.mao.length, 2, 'comprou ao destrancar totalmente');
});
prova('regra: controle Entity Tracker', 'conjurar uma porta (a outra continua trancada) não é destrancar totalmente: só a compra do entrar', () => {
  const { e, fr } = comSala(); igual([e.objs[fr].portas.d, e.jogs[0].zonas.mao.length], [false, 1]);
});
prova('regra: destrancar totalmente (709.5, destrancaTotal)', 'só com as duas portas abertas e por quem a gat olha', () => {
  const { e, fr } = comSala(); const o = e.objs[fr], ev = { ev: 'destranca', id: fr, ts: o.ts, porta: 'e', j: 0 };
  igual(M.destrancouTotal(e, ev, 0), false); o.portas = { e: true, d: true }; igual([M.destrancouTotal(e, ev, 0), M.destrancouTotal(e, ev, 1)], [true, false]);
});

// ── família {E} como custo do "a menos que pague" (107.14, 118.12: aMenosQue custo energia, N ou contado) ──
const RI = 'Rush of Inspiration';
const inspira = (energia: number) => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Mountain']], mao: [[0, RI], [0, 'Hill Giant']] });
  e.jogs[0].marc = { energy: energia }; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RI && !o.face); resolveTudo(e);
  return e;
};
prova(RI, 'com {E}{E}: compra 2 e paga as duas energias, não descarta (mão 3, energia 0)', () => {
  const e = inspira(2); igual([e.jogs[0].zonas.mao.length, e.jogs[0].marc.energy, e.jogs[0].zonas.cemiterio.length], [3, 0, 1]);
});
prova(RI, 'controle: com só {E}: compra 2 e descarta 1 ao acaso (mão 2, energia 1 intacta)', () => {
  const e = inspira(1); igual([e.jogs[0].zonas.mao.length, e.jogs[0].marc.energy, e.jogs[0].zonas.cemiterio.length], [2, 1, 2]);
});
const VS = 'Volatile Stormdrake';
const troca = (alvo: string, energia: number) => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, alvo]], mao: [[0, VS]] }); e.jogs[0].marc = { energy: energia };
  M.avancar(e); conjVS(e); resolveTudo(e); return e;
};
const conjVS = (e: any) => respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VS);
prova(VS, 'troca com o Hill Giant (VM 4) e ganha {E}x4: paga 4 {E} e fica com o Giant', () => {
  const e = troca('Hill Giant', 0); const g = objN(e, 0, 'Hill Giant');
  igual([!!g, e.jogs[0].marc.energy || 0, !!objN(e, 1, VS)], [true, 0, true]);
});
prova(VS, 'controle: troca com o Colossal Dreadmaw (VM 6), só 4 {E}: sacrifica o Dreadmaw, fica com as 4 energias', () => {
  const e = troca('Colossal Dreadmaw', 0);
  igual([!!objN(e, 0, 'Colossal Dreadmaw'), e.jogs[1].zonas.cemiterio.map((id: number) => e.objs[id].n), e.jogs[0].marc.energy], [false, ['Colossal Dreadmaw'], 4]);
});
prova('regra: {E} no "a menos que pague" (107.14, aMenosQue energia)', 'paga tirando os marcadores; sem energia bastante não há opção de pagar', () => {
  const e = cena({ campo: [[0, 'Island']] }); const ctx = { voce: 0, este: e.campo[0] } as any, f = { op: 'comprar', quem: 'voce', aMenosQue: { quem: 'voce', custo: { energia: 2 } } } as any;
  igual(M.fxSuportado([f]), true); e.jogs[0].marc = { energy: 3 }; const m0 = e.jogs[0].zonas.mao.length;
  M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.a === 'pagar') || ops[0]);
  igual([e.jogs[0].marc.energy, e.jogs[0].zonas.mao.length - m0], [1, 0]);
  e.jogs[0].marc = { energy: 1 }; M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.a === 'pagar') || ops[0]);
  igual([e.jogs[0].marc.energy, e.jogs[0].zonas.mao.length - m0], [1, 1]);
});

// ── família "escolha até N entre as afetadas desta vez" (virar todos → anterior = as viradas; escolherObjeto em anterior qtd {ate}) ──
const SR = 'Suppression Ray';
const raio = (energia: number, jaVirada = false) => {
  const e = cena({ campo: [...Array(5).fill(0).map(() => [0, 'Plains']), [1, 'Hill Giant'], [1, 'Llanowar Elves'], [1, 'Grizzly Bears', { virada: jaVirada }]], mao: [[0, SR]] });
  e.jogs[0].marc = { energy: energia }; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SR && !o.face);
  const xDe = (p: any) => p.ctx?.op === 'pagarX' ? p.ops.findIndex((o: any) => o.v === Math.min(2, energia)) : -1;
  alvoJog(e, 1); resolveTudo(e, xDe);
  const st = (n: string) => objN(e, 1, n).marc.stun || 0, vir = (n: string) => objN(e, 1, n).virada;
  return { e, st, vir };
};
prova(SR, 'vira as 3 criaturas do alvo; paga {E}{E} e põe marcador de atordoamento em 2 delas', () => {
  const { e, st, vir } = raio(2);
  igual([vir('Hill Giant'), vir('Llanowar Elves'), vir('Grizzly Bears'), st('Hill Giant') + st('Llanowar Elves') + st('Grizzly Bears'), e.jogs[0].marc.energy], [true, true, true, 2, 0]);
});
prova(SR, 'controle: sem energia, vira todas e nenhuma ganha atordoamento', () => {
  const { st, vir } = raio(0);
  igual([vir('Hill Giant'), st('Hill Giant') + st('Llanowar Elves') + st('Grizzly Bears')], [true, 0]);
});
prova(SR, 'a que já estava virada não foi "virada desta maneira": com {E}x3 (paga 2) só as outras 2 ganham atordoamento', () => {
  const { e, st } = raio(3, true);
  igual([st('Grizzly Bears'), st('Hill Giant') + st('Llanowar Elves'), e.jogs[0].marc.energy], [0, 2, 1]);
});
prova('regra: virar todas guarda as viradas desta vez em anterior', 'escolherObjeto em anterior escolhe até N delas', () => {
  const e = cena({ campo: [[0, 'Island'], [1, 'Hill Giant'], [1, 'Grizzly Bears', { virada: true }]] }); const ctx = { voce: 0, este: e.campo[0] } as any;
  M.executar(e, { op: 'virar', em: { todos: { tipo: ['Creature'], zona: 'campo' } } } as any, ctx);
  igual(ctx.movidos.map((m: any) => e.objs[m.id].n), ['Hill Giant']);
  igual([M.fxSuportado([{ op: 'escolherObjeto', em: 'anterior', qtd: { ate: 1 } }]), M.fxSuportado([{ op: 'escolherObjeto', em: 'anterior' }])], [true, false]);
});

// ── família "alvo N" dentro do filtro (ehAlvo, par do naoAlvo: combateCom {ehAlvo:0} = "blocking or blocked by target creature") ──
const TR = 'Trial';
const julga = (alvo: string) => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Serra Angel'], [1, 'Hill Giant']], mao: [[0, TR]] });
  const hg = objN(e, 1, 'Hill Giant'), gb = objN(e, 0, 'Grizzly Bears'), le = objN(e, 0, 'Llanowar Elves');
  e.turno.combate = { atk: [{ id: hg.id, ts: hg.ts, alvo: { jog: 0 }, def: 0, bloq: [{ id: gb.id, ts: gb.ts }, { id: le.id, ts: le.ts }], bloqueado: true }] } as any;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TR && (!o.face || o.face === 'esq'));
  alvoObj(e, alvo); resolveTudo(e); return e;
};
const maoDe = (e: any) => e.jogs[0].zonas.mao.map((id: number) => e.objs[id].n).sort();
prova(TR, 'mira o Hill Giant atacante: as duas criaturas que o bloqueiam voltam à mão do dono; o Giant e a Serra ficam', () => {
  const e = julga('Hill Giant'); igual([maoDe(e), !!objN(e, 1, 'Hill Giant'), !!objN(e, 0, 'Serra Angel')], [['Grizzly Bears', 'Llanowar Elves'], true, true]);
});
prova(TR, 'controle: mira a Serra Angel (fora do combate): ninguém volta', () => {
  const e = julga('Serra Angel'); igual([maoDe(e), !!objN(e, 0, 'Grizzly Bears')], [[], true]);
});
prova('regra: ehAlvo no filtro (é o alvo N, mesmo objeto)', 'bate só no alvo N com o mesmo ts; naoAlvo é o contrário', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [0, 'Grizzly Bears']] }); const hg = objN(e, 0, 'Hill Giant'), gb = objN(e, 0, 'Grizzly Bears');
  const ctx = { voce: 0, alvos: [[{ o: hg.id, ts: hg.ts }]] } as any;
  igual([M.bate(e, hg, { ehAlvo: 0 }, ctx), M.bate(e, gb, { ehAlvo: 0 }, ctx), M.bate(e, gb, { naoAlvo: 0 }, ctx), M.filtroOk({ ehAlvo: 0 })], [true, false, true, true]);
});

// ── Drowner of Truth: reprovada (WRAITHSEER nuvem 23/12). O "if {C} was spent" já existe (manaGasta de este cores C, adamante),
// mas com o gatilho conjura quem este zonaAtiva pilha a cena com Wastes não criou ficha nenhuma: a causa (gatilho de conjurar
// desta mágica ou a mana por tipo gravada depois do evento 601.2i) não foi achada a tempo.
reprovada('Drowner of Truth', 'conjurada com {C} gasto: cria duas fichas Eldrazi Spawn 0/1', 'gatilho "when you cast" com manaGasta C não dispara na cena; causa não achada', () => {});
