// src/motor/testes/prova/mesa-falta17.test.ts — 18/12: Karn, Scion of Urza; Izzet Generatorium; Tithing Blade; Quintorius Kand; Aether Refinery. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, terrenos, objN, opsDe } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const URSO = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', SOL = 'Sol Ring', SC = 'Storm Crow';
const KS = 'Karn, Scion of Urza', IG = 'Izzet Generatorium', TB = 'Tithing Blade', CS = 'Consuming Sepulcher', QK = 'Quintorius Kand', AR = 'Aether Refinery';
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const podeAtv = (e: any, n: string, k: number) => opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === n && (o as any).k === k);
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id].n === n) || (o.o !== undefined && e.objs[o.o].n === n));
const energia = (e: any) => (e.jogs[0].marc || {}).energy || 0;
const exil = (e: any, n: string) => e.objs[e.jogs[0].zonas.exilio.find((id: number) => e.objs[id].n === n)];

prova(KS, '+1: um OPONENTE escolhe qual das duas vai para a sua mão; a outra é exilada com marcador de prata', () => {
  const e = cena({ campo: [[0, KS]] }); e.por(0, HG, { zona: 'grimorio' }); e.por(0, LB, { zona: 'grimorio' }); leal(e, KS, 5); const quem: number[] = []; ativa(e, KS, 0);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'cavar') return -1; quem.push(p.j); return pega(e, LB)(p); });
  igual([quem, naZona(e, 0, 'mao'), naZona(e, 0, 'exilio'), exil(e, HG).marc.silver, objN(e, 0, KS).marc.loyalty], [[1], [LB], [HG], 1, 6]);
});
prova(KS, '−1: só a carta com marcador de prata volta para a mão', () => {
  const e = cena({ campo: [[0, KS]] }); e.por(0, URSO, { zona: 'exilio' }); const p = e.por(0, HG, { zona: 'exilio' }); p.marc = { silver: 1 }; leal(e, KS, 5); ativa(e, KS, 1); resolveTudo(e);
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'exilio'), objN(e, 0, KS).marc.loyalty], [[HG], [URSO], 4]);
  leal(e, KS, 5); ativa(e, KS, 1); resolveTudo(e); igual([naZona(e, 0, 'mao'), naZona(e, 0, 'exilio')], [[HG], [URSO]], 'sem prata, nada volta');
});
prova(KS, '−2: Construto 0/0 com +1/+1 por artefato seu (ele conta)', () => {
  const e = cena({ campo: [[0, KS], [0, SOL], [1, SOL]] }); leal(e, KS, 5); ativa(e, KS, 2); resolveTudo(e); const c = e.objs[e.campo.find((id: number) => e.objs[id].ficha)];
  igual([M.poder(e, c), M.resistencia(e, c)], [2, 2]);
});
prova(IG, 'só compra depois de pagar ou perder 4 {E} no turno; ganhar energia dá uma a mais', () => {
  const e = cena({ campo: [[0, IG], [0, 'Mountain']], mao: [[0, LB]] }); M.avancar(e); M.marcadorJogador(e, 0, 'energy', 4); igual(energia(e), 5, '4+1'); e.perg = null; M.avancar(e); ok(!podeAtv(e, IG, 0), 'nada pago');
  M.marcadorJogador(e, 0, 'energy', 3, true); e.perg = null; M.avancar(e); ok(!podeAtv(e, IG, 0), 'só 3 pagas');
  M.marcadorJogador(e, 0, 'energy', 1, true); e.perg = null; M.avancar(e); ok(podeAtv(e, IG, 0), '4 pagas'); const m = naZona(e, 0, 'mao').length; ativa(e, IG, 0); resolveTudo(e);
  igual([naZona(e, 0, 'mao').length - m, objN(e, 0, IG).virada], [1, true]);
  objN(e, 0, IG).virada = false; e.turno.n++; e.perg = null; M.avancar(e); ok(!podeAtv(e, IG, 0), 'a conta é só deste turno');
});
prova(IG, 'perder menos do que o pedido conta só o que havia', () => {
  const e = cena({ campo: [[0, IG], [0, 'Mountain']], mao: [[0, LB]] }); M.avancar(e); M.marcadorJogador(e, 0, 'energy', 2); M.marcadorJogador(e, 0, 'energy', 9, true); e.perg = null; M.avancar(e); igual([energia(e), podeAtv(e, IG, 0)], [0, false]);
});
for (const onde of ['campo', 'cemiterio']) prova(TB, `artesanato exilando criatura do ${onde}: sai do campo e volta transformada, objeto novo`, () => {
  const e = cena({ campo: [[0, TB], ...terrenos(5, 0, 'Swamp'), [1, URSO], ...(onde === 'campo' ? [[0, HG]] : [])] }); if (onde === 'cemiterio') e.por(0, HG, { zona: 'cemiterio' }); e.por(1, SC, { zona: 'cemiterio' }); M.avancar(e);
  const ts = objN(e, 0, TB).ts, vi: string[] = []; ativa(e, TB, 0);
  resolveTudo(e, (p: any) => { if (!e.pilha.length) { ok(p.tipo === 'custo', p.tipo); } else ok(!noCampo(e, 0).includes(TB), 'a lâmina é exilada como custo'); if (p.tipo === 'custo') vi.push(...p.ops.map((o: any) => e.objs[o.id].n)); return -1; });
  const o = e.objs[e.campo.find((id: number) => M.dadoDe(e, e.objs[id]).n === CS)]; ok(o, 'voltou como ' + CS); ok(o.ts !== ts, 'objeto novo (400.7)');
  igual([naZona(e, 0, 'exilio'), noCampo(e, 1), naZona(e, 1, 'cemiterio'), vi.filter(n => n !== HG)], [[HG], [URSO], [SC], []]);
});
prova(TB, 'sem criatura sua no campo nem no cemitério não dá para fazer artesanato; com ficha de criatura dá', () => {
  const e = cena({ campo: [[0, TB], ...terrenos(5, 0, 'Swamp'), [0, 'Mountain'], [1, URSO]], mao: [[0, LB]] }); e.por(0, LB, { zona: 'cemiterio' }); M.avancar(e); ok(!podeAtv(e, TB, 0), 'sem criatura');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Goblin'] } } as any, { voce: 0, este: objN(e, 0, TB).id, alvos: [] } as any, ((_j: number, _t: string, ops: any[]) => ops[0]) as any); e.perg = null; M.avancar(e); ok(podeAtv(e, TB, 0), 'com a ficha');
});
prova(TB, 'ao entrar, cada oponente sacrifica uma criatura', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, HG], [1, URSO]], mao: [[0, TB]] }); M.avancar(e); conj(e, TB); resolveTudo(e); igual([naZona(e, 1, 'cemiterio'), noCampo(e, 0).includes(HG)], [[URSO], true]);
});
prova(QK, '−6: exila as escolhidas do seu cemitério, {R} por carta, e joga essas cartas neste turno (conjurar do exílio: 2 de dano e 2 de vida)', () => {
  const e = cena({ campo: [[0, QK]] }); for (const n of [LB, SOL, 'Mountain', URSO]) e.por(0, n, { zona: 'cemiterio' }); e.por(1, SC, { zona: 'cemiterio' }); leal(e, QK, 6); ativa(e, QK, 2);
  const vistos = new Set<string>(), quer = [LB, SOL, 'Mountain'];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; for (const o of p.ops) if (o.o !== undefined) vistos.add(e.objs[o.o].n); const i = p.ops.findIndex((o: any) => o.o !== undefined && quer.includes(e.objs[o.o].n)); return i >= 0 ? i : p.ops.findIndex((o: any) => o.o === undefined); });
  ok(!vistos.has(SC), 'só do seu cemitério'); igual([naZona(e, 0, 'exilio').sort(), naZona(e, 0, 'cemiterio'), noCampo(e, 0).includes(QK)], [[...quer].sort(), [QK, URSO].filter(n => naZona(e, 0, 'cemiterio').includes(n)).sort((a, b) => naZona(e, 0, 'cemiterio').indexOf(a) - naZona(e, 0, 'cemiterio').indexOf(b)), false]);
  igual(Object.values(e.jogs[0].reserva || {}).reduce((a: number, b: any) => a + (typeof b === 'number' ? b : 0), 0), 3, 'RRR');
  ok(opsDe(e, 'terreno').concat(opsDe(e, 'jogarTerreno')).some((o: any) => e.objs[o.id].n === 'Mountain'), 'joga o terreno do exílio'); ok(!opsDe(e, 'conjurar').some((o: any) => e.objs[o.id].n === URSO), 'a que ficou não');
  const v = e.jogs[1].vida; conj(e, LB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(v - e.jogs[1].vida, 3, 'Quintorius já saiu: só o raio');
});
prova(QK, 'com Quintorius em campo, conjurar do exílio dá 2 de dano e 2 de vida; a permissão acaba no fim do turno', () => {
  const faz = (passa: boolean) => {
    const e = cena({ campo: [[0, QK], ...terrenos(1)] }); e.por(0, LB, { zona: 'cemiterio' }); leal(e, QK, 8); ativa(e, QK, 2); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined)) : -1);
    igual(objN(e, 0, QK).marc.loyalty, 2); if (passa) { e.turno.n++; e.perg = null; M.avancar(e); return opsDe(e, 'conjurar').length; }
    const v = e.jogs.map((x: any) => x.vida); conj(e, LB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); return [v[1] - e.jogs[1].vida, e.jogs[0].vida - v[0]];
  };
  igual(faz(false), [5, 2]);
});
for (const [x, sobra] of [[5, 1], [1, 5], [0, 6]]) prova(AR, `{T}: ganha {E} em dobro e paga ${x}: ${x ? `Aetherborn ${x}/${x} preta, sem marcadores` : 'sem ficha'}`, () => {
  const e = cena({ campo: [[0, AR]] }); M.avancar(e); (e.jogs[0].marc ||= {}).energy = 4; ativa(e, AR, 0); const ops: number[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha') return -1; ops.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === x); });
  const f = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha); igual([[...ops].sort(), energia(e)], [[0, 1, 2, 3, 4, 5, 6], sobra]);
  igual(f.map((o: any) => [M.poder(e, o), M.resistencia(e, o), o.marc['+1/+1'] || 0, M.dadoDe(e, o).sub]), x ? [[x, x, 0, ['Aetherborn']]] : []);
});
prova(AR, 'a energia paga conta para o Izzet Generatorium', () => {
  const e = cena({ campo: [[0, AR], [0, IG]] }); M.avancar(e); (e.jogs[0].marc ||= {}).energy = 4; ativa(e, AR, 0); resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ops[0].a === 'escolha' ? p.ops.findIndex((o: any) => o.v === 4) : -1); e.perg = null; M.avancar(e); ok(podeAtv(e, IG, 0));
});
