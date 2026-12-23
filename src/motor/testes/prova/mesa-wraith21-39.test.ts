// src/motor/testes/prova/mesa-wraith21-39.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, respE, resolveTudo } from './ajuda';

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

// ── família escolher tipo de terreno básico ao entrar (205.3i, 305.6: o 'escolher' o 'tipoTerreno' + sub ['escolhido'] dá a mana intrínseca) ──
const MP = 'Multiversal Passage';
const passagem = (tipo: string, vida: boolean) => {
  const e = cena({ mao: [[0, MP]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === MP);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === tipo) : p.ops.findIndex((o: any) => o.a === (vida ? 'pagar' : 'naoPagar')));
  return { e, o: objN(e, 0, MP) };
};
const manaDe = (e: any, o: any) => M.dadoDe(e, o).atv.filter((a: any) => a.deMana).flatMap((a: any) => a.fx.flatMap((f: any) => f.prod));
prova(MP, 'escolhe Swamp e paga 2 de vida: é Land — Swamp, entra desvirada e produz B', () => {
  const { e, o } = passagem('Swamp', true);
  igual([M.dadoDe(e, o).sub, manaDe(e, o), o.virada, e.jogs[0].vida], [['Swamp'], ['B'], false, 38]);
});
prova(MP, 'controle: escolhe Island e não paga: Island virada, produz U, vida igual', () => {
  const { e, o } = passagem('Island', false);
  igual([M.dadoDe(e, o).sub, manaDe(e, o), o.virada, e.jogs[0].vida], [['Island'], ['U'], true, 40]);
});
prova('regra: escolher tipo de terreno básico (205.3i, tipoTerreno)', 'as opções são os 5 tipos básicos de terreno', () => {
  const e = cena({ mao: [[0, MP]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === MP);
  respE(e, (o: any) => o.a === 'pagar'); ok(e.perg && e.perg.tipo === 'escolha', 'perguntou'); igual(e.perg.ops.map((o: any) => o.v), ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']);
});

// ── família custo que depende do alvo (601.2c antes de 601.2f: equipar com menosPorCor lê as cores da criatura alvo, como o menosPoder) ──
const DB = 'Dragonfire Blade';
const opsLamina = (e: any) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === DB) : []; };
const forests = (n: number) => Array(n).fill(0).map(() => [0, 'Forest']);
prova(DB, 'equipar {4} com {1} a menos por cor: o Urso (verde) equipa com 3 terrenos e paga os 3', () => {
  const e = cena({ campo: [[0, DB], [0, 'Grizzly Bears'], ...forests(3)] }); const ops = opsLamina(e); ok(ops.length > 0, 'equipar oferecido');
  M.responder(e, e.perg.ops.indexOf(ops[0])); resolveTudo(e);
  igual([objN(e, 0, DB).anexo?.id === objN(e, 0, 'Grizzly Bears').id, M.poder(e, objN(e, 0, 'Grizzly Bears'))], [true, 4]);
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Forest' && e.objs[id].virada).length, 3, 'pagou {3}');
});
prova(DB, 'controle: criatura incolor (Ornithopter) paga {4}; com 3 terrenos não dá', () => {
  igual(opsLamina(cena({ campo: [[0, DB], [0, 'Ornithopter'], ...forests(3)] })).length, 0, 'sem desconto');
  ok(opsLamina(cena({ campo: [[0, DB], [0, 'Ornithopter'], ...forests(4)] })).length > 0, 'com 4 dá');
});
prova('regra: custo de equipar por cor da alvo (menosPorCor)', 'reducaoAlvo dá 2 para uma alvo de duas cores', () => {
  const e = cena({ campo: [[0, DB], [0, 'Baleful Strix']] }); const w = objN(e, 0, 'Baleful Strix');
  const hab = { _equipar: true, _menosCores: true } as any;
  igual(M.reducaoAlvo(e, 0, [[{ o: w.id }]], hab).g, 2);
});

// ── família permissão de conjurar "from any graveyard" (601.3: podeJogar de cemiterio sem dono 'voce' olha todos os cemitérios) ──
const URA = 'Urabrask', LB = 'Lightning Bolt';
const capIII = () => M.carta(URA).faces[0].gat.find((g: any) => g.n === 3).fx[0];
const comBoltAlheio = (comEfeito: boolean) => {
  const e = cena({ campo: [[0, 'Mountain']] }); const b = e.por(1, LB, { zona: 'cemiterio' }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
  if (comEfeito) M.executar(e, capIII(), { voce: 0, este: -1 } as any, null as any);
  (e as any).perg = null; M.avancar(e); return { e, b };
};
prova(URA, 'III: conjura o Lightning Bolt do cemitério do oponente; ao resolver ele vai para o exílio, não para o cemitério', () => {
  const { e, b } = comBoltAlheio(true);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'), 'criatura não');
  respE(e, (o: any) => o.a === 'conjurar' && o.id === b.id); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([e.jogs[1].vida, e.objs[b.id].zona], [37, 'exilio']);
});
prova(URA, 'controle: sem o capítulo III o Bolt do oponente não é conjurável', () => {
  const { e, b } = comBoltAlheio(false); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === b.id), 'não oferece');
});
prova('regra: permissão "from any graveyard" (601.3, permCemAlheio)', 'com dono voce (Kess) só o seu cemitério conta', () => {
  const e = cena({ campo: [[0, 'Kess, Dissident Mage']] }); igual(M.permCemAlheio(e, 0), false);
  M.executar(e, capIII(), { voce: 0, este: -1 } as any, null as any); igual(M.permCemAlheio(e, 0), true);
});
