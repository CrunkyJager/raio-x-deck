// src/motor/testes/prova/mesa-reprova68.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das cartas consertadas
// (3 jogadores, X=0, teto "até dois", alvo do oponente, fim do turno). O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, conj, terrenos, naZona, noCampo, objN, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes', GB = 'Grizzly Bears', HG = 'Hill Giant';
const alvoN = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const viradas = (e: any, j: number) => e.campo.filter((id: number) => e.objs[id].ctrl === j && M.viradaBaixo(e.objs[id])).length;
const viradasLand = (e: any, j: number, n?: string) => e.campo.filter((id: number) => e.objs[id].ctrl === j && e.objs[id].virada && (!n || e.objs[id].n === n)).length;

// ── Kozilek, the Broken Reality: "up to two target players each manifest two cards from their hands. For each card manifested this way, you draw a card." ──
const KZ = 'Kozilek, the Broken Reality';
const kozilek3 = (alvos: number[], maos: Record<number, string[]>) => {
  const mao: any[] = [[0, KZ]]; for (const j of [1, 2]) for (const n of maos[j] || []) mao.push([j, n]);
  const e = cena({ jogs: 3, campo: terrenos(9, 0, WA), mao }); const g0 = e.jogs[0].zonas.grimorio.length; conj(e, KZ);
  const usados: number[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.jog !== undefined && alvos.includes(o.jog) && !usados.includes(o.jog));
    if (k >= 0) { usados.push(p.ops[k].jog); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); });
  return { e, comprou: g0 - e.jogs[0].zonas.grimorio.length };
};
prova(KZ, '3 jogadores: os dois oponentes são alvo; o de mão com uma carta só manifesta uma e eu compro só as manifestadas (3), não 4', () => {
  const { e, comprou } = kozilek3([1, 2], { 1: ['Llanowar Elves', 'Mountain'], 2: ['Island'] });
  igual(viradas(e, 1), 2); igual(viradas(e, 2), 1, 'só tinha uma carta'); igual(viradas(e, 0), 0, 'eu não sou alvo'); igual(e.jogs[2].zonas.mao.length, 0); igual(comprou, 3, 'uma compra por carta manifestada');
});
prova(KZ, 'zero alvos ("up to"): ninguém manifesta e não compro nada; mão do oponente intacta', () => {
  const { e, comprou } = kozilek3([], { 1: ['Llanowar Elves', 'Mountain'] });
  ok(noCampo(e, 0).includes(KZ), 'resolveu'); igual(viradas(e, 1), 0); igual(e.jogs[1].zonas.mao.length, 2); igual(comprou, 0);
});
prova(KZ, 'alvo com mão vazia: nada manifestado, nada comprado', () => {
  const { e, comprou } = kozilek3([1], {}); igual(viradas(e, 1), 0); igual(comprou, 0);
});

// ── Warp World: cada jogador embaralha as permanentes que POSSUI, revela esse tanto, põe artefato/criatura/terreno, depois encantamento ──
const WW = 'Warp World';
prova(WW, '3 jogadores: cada um volta com as próprias permanentes (dono), e a que eu controlo mas outro possui vai ao grimório do dono', () => {
  const e = cena({ jogs: 3, grimorio: 0, campo: [...terrenos(8, 0), [1, HG], [2, GB], [2, 'Forest']], mao: [[0, WW], A] });
  const emprestada = e.por(0, 'Llanowar Elves'); emprestada.dono = 1;   // possuída pelo jogador 1, controlada por mim
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WW); ok(k >= 0, 'conjura'); M.responder(e, k); resolveTudo(e);
  igual(noCampo(e, 1).sort(), [HG, 'Llanowar Elves'].sort(), 'o 1 recebe de volta a dele e a emprestada'); igual(noCampo(e, 2).sort(), [GB, 'Forest'].sort());
  igual(noCampo(e, 0).filter((n: string) => n === 'Mountain').length, 8, 'as minhas oito voltam');
  ok(!noCampo(e, 0).includes('Llanowar Elves'), 'o Elfo é do jogador 1: não volta sob o meu controle');
});

// ── Weaver of Blossoms: "{T}: Add one mana of any color." / Blossom-Clad Werewolf: "{T}: Add two mana of any one color." — a mana de verdade ──
const WB = 'Weaver of Blossoms';
const tocaMana = (e: any) => { const k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === WB); ok(k >= 0, 'mana da Weaver oferecida'); M.responder(e, k); resolveTudo(e); };
const somaReserva = (e: any) => Object.values(e.jogs[0].reserva as Record<string, number>).reduce((a, b) => a + b, 0);
prova(WB, 'tocar o {T} da Weaver (dia) põe UMA mana na reserva; virada em Werewolf (noite) põe DUAS da mesma cor', () => {
  const e = cena({ campo: [[0, WB, { obj: { doente: false } }]], mao: [A] }); e.perg = null; M.avancar(e);
  const o = objN(e, 0, WB); igual(o.face ?? null, null, 'de dia: frente');
  tocaMana(e); igual(somaReserva(e), 1, 'uma mana'); ok(objN(e, 0, WB).virada, 'virou');
  const f = cena({ campo: [[0, WB, { obj: { doente: false } }]], mao: [A] }); f.perg = null; M.avancar(f); M.mudarDiaNoite(f, 'noite');
  igual(objN(f, 0, WB).face, 0, 'de noite: Blossom-Clad Werewolf');
  tocaMana(f); igual(somaReserva(f), 2, 'duas manas');
  igual(Object.values(f.jogs[0].reserva as Record<string, number>).filter(v => v > 0).length, 1, 'duas da MESMA cor ("any one color")');
});

// ── Snap: "Untap up to two lands." — teto de dois, de qualquer dono ──
const SN = 'Snap';
prova(SN, 'quatro terrenos virados (2 meus pagaram + 2 do oponente): desvira no máximo DOIS', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, GB], [1, 'Forest', { virada: true }], [1, 'Forest', { virada: true }]], mao: [[0, SN], A] });
  const antes = viradasLand(e, 0) + viradasLand(e, 1); igual(antes, 2, 'só as do oponente viradas na cena');
  M.avancar(e); conj(e, SN); resolveTudo(e, ou(alvoN(e, GB, 1)));
  ok(!noCampo(e, 1).includes(GB), 'Urso voltou à mão');
  const viradasDepois = viradasLand(e, 0) + viradasLand(e, 1); igual(viradasDepois, 4 - 2, 'dos 4 viradas (2 Ilhas pagas + 2 Florestas) sobram 2');
});

// ── Teferi, Hero of Dominaria: +1: compre uma carta. No início do próximo final de turno, desvire até dois terrenos. ──
prova('Teferi, Hero of Dominaria', '+1 de verdade: compra 1 e no final do turno desvira no máximo dois terrenos (de qualquer dono)', () => {
  const e = cena({ campo: [[0, 'Teferi, Hero of Dominaria', { obj: { doente: false } }], [0, 'Island', { virada: true }], [0, 'Island', { virada: true }], [0, 'Island', { virada: true }], [1, 'Forest', { virada: true }]], mao: [A] });
  const m0 = e.jogs[0].zonas.grimorio.length; e.perg = null; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Teferi, Hero of Dominaria'); ok(k >= 0, '+1 oferecido');
  ativa(e, 'Teferi, Hero of Dominaria', 0); resolveTudo(e);
  igual(m0 - e.jogs[0].zonas.grimorio.length, 1, 'comprou 1'); igual(viradasLand(e, 0) + viradasLand(e, 1), 4, 'ainda viradas até o final do turno');
  const esc: string[][] = []; andaAte(e, 'final'); for (let g = 0; g < 12 && e.turno.passo === 'final' && (viradasLand(e, 0) + viradasLand(e, 1) === 4 || e.perg?.tipo === 'desvirar'); g++) { if (!e.perg) M.avancar(e); const q: any = e.perg; if (q.tipo === 'desvirar') { esc.push(1); M.responder(e, (k => k >= 0 ? k : q.ops.findIndex((o: any) => o.a === 'desvirar'))(q.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].ctrl === 1)), (x: any) => x.turno.passo !== 'final'); continue; } M.responder(e, q.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.turno.passo !== 'final'); }   // ainda no passo final: o desvirar do oponente na manutenção dele não entra na conta
  igual(esc.length, 2, 'perguntou duas vezes (até dois)'); igual(viradasLand(e, 1), 0, 'a Floresta do oponente foi desvirada'); igual(viradasLand(e, 0) + viradasLand(e, 1), 2, 'desvirou exatamente dois dos quatro');
});

// ── Impostor Syndrome: a cópia vale também se a criatura morre no mesmo dano; dano a outro oponente (3 jogadores) ──
const IS = 'Impostor Syndrome', DR = 'Colossal Dreadmaw';
const copiasDe = (e: any, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n === n);
prova(IS, '3 jogadores: o ataque ao jogador 2 (não ao 1) também cria a cópia', () => {
  const e = cena({ jogs: 3, campo: [[0, IS], [0, GB, { obj: { doente: false } }]], mao: [A] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { jog: 2 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(e.jogs[2].vida, 38); igual(e.jogs[1].vida, 40); igual(copiasDe(e, GB).length, 1);
});
prova(IS, 'atacante com atropelar que morre no mesmo dano de combate causou dano ao jogador: a cópia vem (informação do último momento)', () => {
  const e = cena({ campo: [[0, IS], [0, DR, { obj: { doente: false, dano: 4 } }], [1, HG]], mao: [A] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, DR)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === HG); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(naZona(e, 0, 'cemiterio').includes(DR), 'o Dreadmaw (com 4 de dano prévio) morreu do golpe do Gigante'); igual(e.jogs[1].vida, 40 - 3, 'atropelou 3');
  igual(copiasDe(e, DR).length, 1, 'ficha cópia do Dreadmaw criada');
});

// ── Drach'Nyen: X = poder da carta exilada (impresso, na zona de exílio), "up to one" ──
const DN = "Drach'Nyen";
prova(DN, 'o poder é o da carta no exílio (2 do Urso), não o do Urso turbinado pelo Giant Growth antes de ser exilado', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp'), [0, 'Mountain'], [0, HG]], mao: [[0, DN], A] }); e.por(1, GB);
  const urso = objN(e, 1, GB); e.por(1, 'Forest'); (urso.marc as any)['+1/+1'] = 3;
  joga(e, DN, alvoN(e, GB, 1)); ok(naZona(e, 1, 'exilio').includes(GB), 'Urso exilado');
  ativa(e, DN); resolveTudo(e, alvoN(e, HG, 0)); const g = objN(e, 0, HG); igual([M.poder(e, g), M.resistencia(e, g)], [5, 3], '3 + 2 (poder do Urso no exílio)');
});
prova(DN, 'sem alvo ("up to one"): equipa com ameaça e +0/+0', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp'), [0, 'Mountain'], [0, HG]], mao: [[0, DN], A] });
  joga(e, DN, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1);
  ativa(e, DN); resolveTudo(e, alvoN(e, HG, 0)); const g = objN(e, 0, HG); igual([M.poder(e, g), M.resistencia(e, g)], [3, 3]); ok(M.temKw(e, g, 'ameaca'), 'ameaça');
});

// ── Nulldrifter: com mana para os dois jeitos, os DOIS são oferecidos e o normal deixa a criatura no campo ──
const ND = 'Nulldrifter';
prova(ND, 'sete Islands: oferece evocar e conjurar normal; escolhendo o normal ({7}) compra 2 e fica', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, ND], A] }); e.perg = null; M.avancar(e);
  const ops = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ND); ok(ops.length >= 2, 'dois jeitos oferecidos: ' + ops.length);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ND && o.normal); ok(k >= 0, 'o normal existe');
  const m = e.jogs[0].zonas.mao.length - 1; M.responder(e, k); resolveTudo(e);
  ok(noCampo(e, 0).includes(ND), 'fica no campo'); igual(e.jogs[0].zonas.mao.length, m + 2, 'comprou 2');
});

// ── Dina's Guidance: sem criatura no grimório não acha nada, e o grimório é embaralhado de qualquer jeito ──
prova("Dina's Guidance", 'grimório sem criatura: não procura nada, mão e cemitério ficam iguais (só a mágica vai ao cemitério)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, WA]], mao: [[0, "Dina's Guidance"], A] }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' });
  const g0 = e.jogs[0].zonas.grimorio.length; joga(e, "Dina's Guidance");
  igual(e.jogs[0].zonas.grimorio.length, g0, 'nada saiu do grimório'); igual(naZona(e, 0, 'cemiterio'), ["Dina's Guidance"]);
});
