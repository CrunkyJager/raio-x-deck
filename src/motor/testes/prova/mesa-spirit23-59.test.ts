// src/motor/testes/prova/mesa-spirit23-59.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Clone … Highland Forest). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const GB = 'Grizzly Bears', HG = 'Hill Giant', A: any = [0, 'Ornithopter'];
/** ataca o jogador `alvo` com `o` sem bloqueio e anda até a principal 2 */
const ataca = (e: any, o: any, alvo = 1, f = (_p: any) => -1) => { o.doente = false; o.entrouT = -1; ate(e, 'atacar'); atacaCom(e, o, { jog: alvo }); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };

// ── Clone ──
const CL = 'Clone';
prova(CL, 'You may have this creature enter as a copy of any creature on the battlefield (a do oponente serve)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, HG]], mao: [[0, CL]] }); conjura(e, CL, sim);
  const c: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'a cópia está no campo'); igual([M.dadoDe(e, c).n, pt(e, c)], [HG, [3, 3]], 'é um Hill Giant 3/3');
});
prova(CL, 'controle: sem copiar entra 0/0 e morre', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, HG]], mao: [[0, CL]] }); conjura(e, CL, nao);
  ok(!noCampo(e, 0).includes(CL), 'não ficou'); ok(naZona(e, 0, 'cemiterio').includes(CL), '0/0 no cemitério');
});

// ── Guild Artisan ──
const GA = 'Guild Artisan';
const comArtesa = (vidas: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, GA]] }); const k = e.por(0, GB); k.cmd = true; e.perg = null;
  vidas.forEach((v, j) => { e.jogs[j].vida = v; }); return [e, k];
};
const tesouros = (e: any) => fichas(e).filter((o: any) => o.n === 'Treasure').length;
prova(GA, 'comandante ataca um jogador e nenhum oponente tem mais vida que ele (empate vale): dois Tesouros', () => {
  const [e, k] = comArtesa([30, 30, 25]); ataca(e, k, 1); igual(tesouros(e), 2);
});
prova(GA, 'controle: outro oponente tem mais vida que o atacado → nada; criatura que não é comandante → nada', () => {
  const [e, k] = comArtesa([20, 30, 35]); ataca(e, k, 1); igual(tesouros(e), 0, 'o jogador 2 tem mais vida');
  const [s, b] = comArtesa([30, 30, 25]); b.cmd = false; ataca(s, b, 1); igual(tesouros(s), 0, 'não é comandante');
});

// ── Cloudblazer ──
const CB = 'Cloudblazer';
prova(CB, 'Flying; ao entrar: ganha 2 de vida e compra dois cards', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Island')], mao: [[0, CB], A] });
  const v = e.jogs[0].vida, m0 = e.jogs[0].zonas.mao.length; conjura(e, CB);
  ok(M.temKw(e, objN(e, 0, CB), 'voar'), 'voa'); igual(e.jogs[0].vida, v + 2); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2);
});

// ── Breaching Dragonstorm ──
const BD = 'Breaching Dragonstorm';
prova(BD, 'ao entrar: exila do topo até uma não-terreno e conjura de graça (VM ≤ 8)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, BD], A] }); noGrim(e, HG); noGrim(e, 'Forest'); conjura(e, BD, sim);
  ok(noCampo(e, 0).includes(HG), 'o Gigante entrou de graça'); ok(!noCampo(e, 0).includes('Forest') && !naZona(e, 0, 'mao').includes('Forest'), 'o terreno não');
});
prova(BD, 'se não conjurar, a carta vai para a mão', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, BD], A] }); noGrim(e, HG); conjura(e, BD, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'mao') : -1);
  ok(naZona(e, 0, 'mao').includes(HG), 'na mão'); ok(!noCampo(e, 0).includes(HG));
});
prova(BD, 'When a Dragon you control enters, return this enchantment to its owner\'s hand (controle: não-Dragão não)', () => {
  const e = cena({ campo: [[0, BD], ...terrenos(6, 0, 'Mountain'), ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, 'Thundermane Dragon'], A] }); e.perg = null;
  conjura(e, GB); ok(noCampo(e, 0).includes(BD), 'o Urso não devolve');
  conjura(e, 'Thundermane Dragon'); ok(naZona(e, 0, 'mao').includes(BD), 'o Dragão devolve para a mão');
});

// ── Final Act ──
const FA = 'Final Act';
const modos = (quero: number[]) => (p: any) => {
  if (p.tipo !== 'modo') return -1;
  const k = p.ops.findIndex((o: any) => o.m !== undefined && quero.includes(o.m) && !(p.ja || []).includes(o.m));
  return k >= 0 ? k : p.ops.findIndex((o: any) => o.m === undefined);
};
prova(FA, 'Choose one or more: destrói todas as criaturas e exila todos os cemitérios (os planeswalkers ficam)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, GB], [1, HG], [1, 'Jace Beleren']], mao: [[0, FA]] });
  e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, 'Forest', { zona: 'cemiterio' }); e.perg = null;
  conjura(e, FA, modos([0, 3]));
  ok(!noCampo(e).includes(GB) && !noCampo(e).includes(HG), 'criaturas destruídas'); ok(noCampo(e, 1).includes('Jace Beleren'), 'o planeswalker fica');
  igual([naZona(e, 0, 'cemiterio').filter(n => n !== FA), naZona(e, 1, 'cemiterio')], [[], []], 'cemitérios exilados (só a própria Final Act cai depois)');
});
prova(FA, 'só o modo dos planeswalkers: o Jace morre, as criaturas ficam', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [1, HG], [1, 'Jace Beleren']], mao: [[0, FA]] }); conjura(e, FA, modos([1]));
  ok(!noCampo(e, 1).includes('Jace Beleren'), 'Jace destruído'); ok(noCampo(e, 1).includes(HG), 'Gigante fica');
});

// ── Dragonborn Champion ──
const DC = 'Dragonborn Champion';
prova(DC, 'Trample; fonte sua causa 5+ de dano a um jogador: compre um card', () => {
  const e = cena({ campo: [[0, DC]] }); const m0 = e.jogs[0].zonas.mao.length; ok(M.temKw(e, objN(e, 0, DC), 'atropelar'), 'atropelar');
  ataca(e, objN(e, 0, DC)); igual(e.jogs[1].vida, 35); igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou 1');
});
prova(DC, 'controle: 3 de dano (Hill Giant) não compra', () => {
  const e = cena({ campo: [[0, DC], [0, HG]] }); const m0 = e.jogs[0].zonas.mao.length;
  ataca(e, objN(e, 0, HG)); igual(e.jogs[1].vida, 37); igual(e.jogs[0].zonas.mao.length, m0);
});

// ── Regal Force ──
const RF = 'Regal Force';
prova(RF, 'ao entrar: compra um card por criatura verde sua (ela conta; o Ornithopter e a do oponente não)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Forest'), [0, 'Llanowar Elves'], [0, GB], A, [1, GB]], mao: [[0, RF]] }); e.perg = null;
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, RF); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 3);
});

// ── Trygon Predator ──
const TP = 'Trygon Predator';
const alvoSol = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : sim(p);
prova(TP, 'Flying; dano de combate a um jogador: pode destruir artefato ou encantamento DESSE jogador', () => {
  const e = cena({ campo: [[0, TP], [1, 'Sol Ring']] }); ok(M.temKw(e, objN(e, 0, TP), 'voar'), 'voa');
  ataca(e, objN(e, 0, TP), 1, alvoSol(e)); ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído');
});
prova(TP, 'controle: o artefato meu (ou de outro jogador) não serve de alvo', () => {
  const e = cena({ jogs: 3, campo: [[0, TP], [0, 'Sol Ring'], [2, 'Sol Ring']] });
  ataca(e, objN(e, 0, TP), 1, alvoSol(e)); ok(noCampo(e, 0).includes('Sol Ring') && noCampo(e, 2).includes('Sol Ring'), 'nenhum destruído');
});

// ── Vexing Puzzlebox ──
const VP = 'Vexing Puzzlebox';
const dadoPend = (e: any) => (e.pend || []).filter((x: any) => x.ev && x.ev.ev === 'rolaDado').map((x: any) => x.ev.v);
const roda = (e: any, j: number, id: number, lados: number) => M.executar(e, { op: 'rolarDado', lados }, { voce: j, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
prova(VP, '{T}: Add one mana of any color. Roll a d20 → gatilho: marcadores de carga = o resultado', () => {
  const e = cena({ campo: [[0, VP]] }); const p = objN(e, 0, VP); igual(cores(pacotes(e, p)), 'WUBRG');
  e.perg = null; M.ativarMana(e, 0, p.id, 0, 0);
  igual(Object.values(e.jogs[0].reserva).reduce((s: number, v: any) => s + v, 0), 1, 'a mana ficou na reserva');
  const v = dadoPend(e); igual(v.length, 1, 'rolou um d20 (gatilho esperando)'); ok(v[0] >= 1 && v[0] <= 20, 'd20: ' + v[0]);
  M.avancar(e); resolveTudo(e); igual((p.marc as any)?.charge || 0, v[0], 'marcadores = o que saiu');
});
prova(VP, 'Whenever you roll one or more dice: d6 de outro efeito seu também põe; o do oponente não', () => {
  const e = cena({ campo: [[0, VP]] }); const p = objN(e, 0, VP); e.perg = null; roda(e, 0, p.id, 6);
  const v = dadoPend(e)[0]; M.avancar(e); resolveTudo(e); igual((p.marc as any)?.charge || 0, v, 'd6 = ' + v);
  const o = cena({ campo: [[0, VP], [1, 'Ornithopter']] }); const q = objN(o, 0, VP); o.perg = null; roda(o, 1, objN(o, 1, 'Ornithopter').id, 6);
  M.avancar(o); resolveTudo(o); igual((q.marc as any)?.charge || 0, 0, 'dado do oponente não conta');
});
prova(VP, '{T}, Remove 100 charge counters: busca um artefato para o campo (com 99 não ativa)', () => {
  const e = cena({ campo: [[0, VP]] }); const p = objN(e, 0, VP); p.marc = { charge: 100 }; noGrim(e, 'Sol Ring'); e.perg = null;
  ativa(e, VP); resolveTudo(e, (q: any) => q.tipo === 'escolherCarta' || q.tipo === 'buscar' ? q.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring') : -1);
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring no campo'); igual((p.marc as any).charge || 0, 0, 'tirou os 100');
  const s = cena({ campo: [[0, VP]] }); objN(s, 0, VP).marc = { charge: 99 }; s.perg = null; M.avancar(s);
  igual(s.perg.ops.filter((o: any) => o.a === 'ativar' && s.objs[o.id].n === VP).length, 0, 'com 99 não');
});

// ── Highland Forest ──
const HF = 'Highland Forest';
prova(HF, 'Snow Land — Mountain Forest: entra virado; {T}: {R} ou {G}', () => {
  const e = cena({ mao: [[0, HF], A] }); terreno(e, HF); const o = objN(e, 0, HF); ok(o.virada, 'entra virado');
  o.virada = false; igual(cores(pacotes(e, o)), 'RG'); const d = M.dadoDe(e, o);
  ok(d.super.includes('Snow') && d.sub.includes('Mountain') && d.sub.includes('Forest'), 'neve, Montanha e Floresta');
});
