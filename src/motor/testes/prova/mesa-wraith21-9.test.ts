// src/motor/testes/prova/mesa-wraith21-9.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, ativa, resolveTudo, objN, respE, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const jaces = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.n === 'Jace').map((o: any) => o.marc.loyalty || 0);

// ── família "fortalecer [tipo] N" (op fortalecer: ficha planeswalker do tipo, criada com lealdade 0 se não houver) ──
const WP = 'Way of the Pyromancer';
prova(WP, 'ao entrar: fortalecer Jace 2 cria a ficha Jace com 2 de lealdade; a estática dá a ela +1: {R}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain')], mao: [[0, WP]] }); conjura(e, WP);
  igual(jaces(e), [2], 'uma ficha Jace com 2');
  const j = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Jace');
  igual([!!j.ficha, M.temTipo(e, j, 'Planeswalker'), (M.dadoDe(e, j).super || []).includes('Legendary')], [true, true, true]);
});
prova("Theorist's Sanctum", '{2}{U}, {T}: fortalecer Jace 2 — com ficha Jace, só marca a que já existe', () => {
  const e = cena({ campo: [[0, "Theorist's Sanctum"], ...terrenos(3, 0, 'Island')] }); e.perg = null;
  M.executar(e, { op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 1 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ativa(e, "Theorist's Sanctum", 0); resolveTudo(e); igual(jaces(e), [3], 'mesma ficha, 1 + 2');
});
prova('Jace, Reality Sculptor', '+1: fortalecer Jace X, X = suas Ilhas (a carta Jace não conta: só ficha)', () => {
  const e = cena({ campo: [[0, 'Jace, Reality Sculptor'], ...terrenos(3, 0, 'Island'), [0, 'Forest']] }); e.perg = null;
  ativa(e, 'Jace, Reality Sculptor', 0); resolveTudo(e); igual(jaces(e), [3]);
  igual(objN(e, 0, 'Jace, Reality Sculptor').marc.loyalty, 6, 'o próprio só ganha o +1');
});
prova('regra: fortalecer (forma do amassar 701.47)', 'sem ficha do tipo, cria com lealdade 0 e não morre (marcadores antes de 704.5i); carta planeswalker do tipo não serve', () => {
  const e = cena({ campo: [[0, 'Jace, Reality Sculptor']] }); e.perg = null;
  ok(M.fxSuportado([{ op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 2 }]), 'aceito');
  M.executar(e, { op: 'fortalecer', quem: 'voce', sub: ['Jace'], qtd: 0 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual(jaces(e), [0], 'criou com 0'); M.avancar(e); igual(jaces(e), [], 'com 0 sai pelas ações de estado');
});

// ── família substituição temporária na própria fonte (efeitoTemporario subst dano quem este: só aquele objeto, enquanto no campo) ──
const GA = 'Gideon, Ally of Zendikar';
const URSO2 = 'Grizzly Bears';
const urso = (e: any) => e.por(1, 'Grizzly Bears');
prova(GA, '+1: vira 5/5 indestrutível e previne todo dano que seria causado a ele neste turno; no turno seguinte não', () => {
  const e = cena({ campo: [[0, GA], [0, 'Llanowar Elves']] }); e.perg = null; const u = urso(e);
  ativa(e, GA, 0); resolveTudo(e); const g = objN(e, 0, GA);
  igual([M.poder(e, g), M.substDano(e, 4, { fonte: u, o: g }), M.substDano(e, 4, { fonte: u, o: objN(e, 0, 'Llanowar Elves') })], [5, 0, 4], 'só nele');
  e.efTemp = e.efTemp.filter((t: any) => t.fim !== 'turno'); igual(M.substDano(e, 4, { fonte: u, o: g }), 4, 'passou o turno');
});
for (const [n, k] of [['Gideon, Champion of Justice', 1], ['Gideon, Martial Paragon', 1], ['Gideon of the Trials', 0], ['Gideon, the Oathsworn', 0]] as const)
  prova(n, 'a habilidade que o anima também previne todo dano a ele neste turno', () => {
    const e = cena({ campo: [[0, n]] }); e.perg = null; const u = urso(e); objN(e, 0, n).marc.loyalty = 9;
    ativa(e, n, k); resolveTudo(e); igual(M.substDano(e, 3, { fonte: u, o: objN(e, 0, n) }), 0);
  });
prova('regra: substituição temporária em "este" vale só para aquele objeto (400.7)', 'saiu e voltou ao campo: é outro objeto, o dano não é mais prevenido', () => {
  const e = cena({ campo: [[0, GA]] }); e.perg = null; const u = urso(e);
  ok(M.fxSuportado([{ op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', subst: [{ ev: 'dano', quem: { este: true }, muda: { prevenir: true } }] }]), 'aceito');
  ativa(e, GA, 0); resolveTudo(e); const g = objN(e, 0, GA); M.mover(e, g.id, 'mao'); M.mover(e, g.id, 'campo'); const g2 = objN(e, 0, GA);
  igual(M.substDano(e, 2, { fonte: u, o: g2 }), 2);
});

// ── família "uma carta saiu do seu cemitério neste turno" (palavra saiuCemiterio; M.mover guarda saiuCemT do dono) ──
const EA = 'Essence Anchor';
const ofereceEA = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === EA); };
prova(EA, '{T}: ficha Zumbi Druida 2/2 só no seu turno e só se uma carta saiu do seu cemitério neste turno', () => {
  const e = cena({ campo: [[0, EA]], mao: [[0, 'Forest']] }); const b = e.por(0, URSO2, { zona: 'cemiterio' });
  ok(!ofereceEA(e), 'nada saiu ainda'); M.mover(e, b.id, 'exilio'); ok(ofereceEA(e), 'saiu: pode');
  ativa(e, EA, 0); resolveTudo(e); igual(noCampo(e, 0).filter((n: string) => n !== EA).length, 1, 'uma ficha');
  e.turno.n += 2; objN(e, 0, EA).virada = false; ok(!ofereceEA(e), 'outro turno: não');
});
prova('regra: "saiu do seu cemitério" é do cemitério do dono (palavra saiuCemiterio)', 'carta do oponente saindo do cemitério dele não conta para você', () => {
  const e = cena({ campo: [[0, EA]], mao: [[0, 'Forest']] }); const b = e.por(1, URSO2, { zona: 'cemiterio' }); M.mover(e, b.id, 'exilio'); ok(!ofereceEA(e));
  const c = e.por(0, URSO2, { zona: 'cemiterio' }); M.mover(e, c.id, 'mao'); ok(ofereceEA(e), 'do seu para a mão: conta');
});

// ── família "a criatura que tripulou/selou esta neste turno" (filtro tripulouEste; pilha.ts anota quem foi virada no custo) ──
const SS = 'Subterranean Schooner';
const alvosSS = (e: any) => { const V = objN(e, 0, SS), f = M.dadoDe(e, V).gat[0].alvos[0].f; return M.objetosQue(e, f, { voce: 0, este: V.id }).map((o: any) => o.n).sort(); };
prova(SS, 'ao atacar: explorar com a criatura alvo que o tripulou neste turno (a que não tripulou não serve)', () => {
  const e = cena({ campo: [[0, SS], [0, 'Llanowar Elves'], [0, URSO2]], mao: [[0, 'Forest']] }); e.perg = null;
  igual(alvosSS(e), [], 'ninguém tripulou');
  ativa(e, SS, 0); resolveTudo(e, (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Llanowar Elves') : -1);
  igual([objN(e, 0, 'Llanowar Elves').virada, alvosSS(e)], [true, ['Llanowar Elves']], 'só o Elfo');
  e.turno.n += 1; igual(alvosSS(e), [], 'no outro turno não vale');
});
prova('regra: tripulou é do mesmo Veículo e do mesmo objeto (702.122a, 400.7)', 'saiu e voltou ao campo, a criatura não tripulou o novo objeto', () => {
  const e = cena({ campo: [[0, SS], [0, URSO2]], mao: [[0, 'Forest']] }); e.perg = null;
  ativa(e, SS, 0); resolveTudo(e); igual(alvosSS(e), [URSO2]);
  const u = objN(e, 0, URSO2); M.mover(e, u.id, 'mao'); M.mover(e, u.id, 'campo'); igual(alvosSS(e), []);
});

// ── Plasma Caster: o formato já dava conta (custo energia, alvo atacando false + combateCom equipada, moeda do rolarDado) ──
const PC = 'Plasma Caster';
const plasma = (ganha: boolean) => {
  const e = cena({ campo: [[0, PC], [0, URSO2], [1, 'Hill Giant'], [1, 'Llanowar Elves']], mao: [[0, 'Forest']] }); e.perg = null;
  const P = objN(e, 0, PC), u = objN(e, 0, URSO2), g = objN(e, 1, 'Hill Giant'); P.anexo = { id: u.id, ts: u.ts }; e.jogs[0].marc = { energy: 3 };
  e.turno.combate = { atk: [{ id: u.id, ts: u.ts, bloq: [{ id: g.id, ts: g.ts }], bloqueado: true, alvo: { jog: 1 } }] };
  const f = M.dadoDe(e, P).atv[0].alvos[0].f; igual(M.objetosQue(e, f, { voce: 0, este: P.id }).map((o: any) => o.n), ['Hill Giant'], 'só quem bloqueia a equipada');
  const a = M.aleat; M.aleat = () => ganha ? 0.9 : 0.1;
  try { ativa(e, PC, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === g.id) : -1); } finally { M.aleat = a; }
  return { e, g };
};
prova(PC, 'pague {E}{E}: alvo que bloqueia a equipada; ganhou a moeda: exila', () => {
  const { e } = plasma(true); igual([naZona(e, 1, 'exilio'), e.jogs[0].marc.energy], [['Hill Giant'], 1]);
});
prova(PC, 'perdeu a moeda: 1 de dano na criatura', () => {
  const { e, g } = plasma(false); igual([noCampo(e, 1).includes('Hill Giant'), g.dano, e.jogs[0].marc.energy], [true, 1, 1]);
});

// ── família cópia "exceto é um N/N [cor]" (ptCopia e soCores nas exceções 707.9b; o clone que entra já escolhia do cemitério) ──
const IA = 'Invasion of Amonkhet';
const derrota = (e: any, escolhe: string | null) => {
  const o = objN(e, 0, IA); o.marc.defense = 0; M.cercoEvento(e, { ev: "dano", o: o.id }); M.avancar(e);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' && p.ctx?.op !== 'copiarPermanente' ? p.ops.findIndex((x: any) => x.a === 'sim')
    : p.tipo === 'escolherCarta' ? p.ops.findIndex((x: any) => escolhe ? x.id !== undefined && e.objs[x.id].n === escolhe : x.a === 'nenhum') : -1);
};
prova(IA, 'derrotada: Lazotep Convert pode entrar como cópia de uma criatura de um cemitério, exceto 4/4 Zumbi preto', () => {
  const e = cena({ campo: [[0, IA]], mao: [[0, 'Forest']] }); e.por(1, 'Hill Giant', { zona: 'cemiterio' }); e.perg = null; derrota(e, 'Hill Giant');
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'entrou criatura'); const d = M.dadoDe(e, c);
  igual([d.n, M.poder(e, c), M.resistencia(e, c), d.cores, (d.sub || []).includes('Zombie'), (d.sub || []).includes('Giant')], ['Hill Giant', 4, 4, 'B', true, true]);
});
prova(IA, 'sem escolher cópia: é Lazotep Convert 4/4', () => {
  const e = cena({ campo: [[0, IA]], mao: [[0, 'Forest']] }); e.por(1, 'Hill Giant', { zona: 'cemiterio' }); e.perg = null; derrota(e, null);
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature')); ok(c, 'entrou');
  igual([M.dadoDe(e, c).n, M.poder(e, c)], ['Lazotep Convert', 4]);
});
prova('regra: exceções da cópia ptCopia/soCores (707.9b)', 'P/R e cores trocados; tipos somados; o resto copiado', () => {
  const r = M.comExceto({ n: 'X', pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Elf'] } as any, { ptCopia: [4, 4], soCores: 'B', maisSub: ['Zombie'] });
  igual([r.pt, r.cores, r.sub], [[4, 4], 'B', ['Elf', 'Zombie']]);
});
