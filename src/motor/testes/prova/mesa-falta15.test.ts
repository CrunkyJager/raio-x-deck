// src/motor/testes/prova/mesa-falta15.test.ts — 18/12: 14 cartas que o motor já sabia jogar e faltava escrever no banco. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, terrenos, objN, mais1, opsDe, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const URSO = 'Grizzly Bears', HG = 'Hill Giant', SOL = 'Sol Ring', SO5 = 'Steel Overseer', LB = 'Lightning Bolt';
const EN = 'Energybending', CF = 'Chandra, Flamecaller', GU = 'Garruk, Unleashed', FD = 'The Fire Nation Drill', SK = 'Skyline Cascade', MI = 'Moonring Island', FT = 'Fertile Thicket';
const HS = 'Haunted Screen', SB = 'Stensia Bloodhall', SD = 'Sarkhan, Dragonsoul', BC = 'Biorganic Carapace', CA = 'Chandra Ablaze', GM = "Gideon's Memorial", GB = 'Gideon Blackblade';
const leal = (e: any, n: string, v: number) => { objN(e, 0, n).marc.loyalty = v; M.avancar(e); };
const quantas = (e: any, n: string) => opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === n).length;
const ultima = (e: any, n: string) => { const k = quantas(e, n); ok(k > 0, n + ' ativa'); ativa(e, n, k - 1); };
const mira = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const jogaTerra = (e: any, n: string) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n); ok(k >= 0, 'jogar ' + n); M.responder(e, k); };

prova(EN, 'seus terrenos viram os cinco tipos básicos até o fim do turno, os do oponente não; compra uma', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, 'Forest']], mao: [[0, EN]] }); M.avancar(e); conj(e, EN); resolveTudo(e);
  const sub = (j: number, n: string) => M.dadoDe(e, objN(e, j, n)).sub.length; igual([sub(0, 'Island'), sub(1, 'Forest'), naZona(e, 0, 'mao').length], [5, 1, 1]);
  andaAte(e, 'manutencao'); igual(sub(0, 'Island'), 1, 'acabou o turno');
});
prova(CF, '−X: X de dano em cada criatura, dos dois lados; a lealdade cai X', () => {
  const e = cena({ campo: [[0, CF], [0, URSO], [1, URSO], [1, HG]] }); leal(e, CF, 4); ultima(e, CF);
  resolveTudo(e, (p: any) => { const k = p.ops.findIndex((o: any) => o.v === 2 || o.x === 2); return p.tipo !== 'alvo' && k >= 0 ? k : -1; });
  igual([noCampo(e, 0).includes(URSO), noCampo(e, 1), objN(e, 1, HG).dano, objN(e, 0, CF).marc.loyalty], [false, [HG], 2, 2]);
});
const garruk = (minhas: number, deles: number[]) => {
  const e = cena({ jogs: deles.length + 1, campo: [[0, GU], ...Array(minhas).fill([0, URSO]), ...deles.flatMap((n, i) => Array(n).fill([i + 1, URSO]))] }); leal(e, GU, 4); ativa(e, GU, quantas(e, GU) - 1); resolveTudo(e);
  return objN(e, 0, GU).marc.loyalty;
};
prova(GU, '−2: +1 de lealdade só se UM oponente tem mais criaturas que você, contando a Besta nova', () => { igual([garruk(0, [2]), garruk(0, [1]), garruk(1, [2]), garruk(0, [1, 1])], [3, 2, 2, 2]); });
prova(FD, '{1}: permanentes dos oponentes perdem resistência a magia e indestrutível até o fim do turno; as suas não', () => {
  const D = 'Darksteel Myr', e = cena({ campo: [...terrenos(1), [0, FD], [0, D], [1, D]] }); M.avancar(e); ultima(e, FD); resolveTudo(e);
  const ind = (j: number) => !!M.temKw(e, objN(e, j, D), 'indestrutivel'); igual([ind(0), ind(1)], [true, false]); andaAte(e, 'manutencao'); igual(ind(1), true);
});
prova(SK, 'ao entrar, a criatura alvo do oponente não é virada, mas se estiver virada não desvira na próxima vez', () => {
  const e = cena({ campo: [[1, URSO], [1, HG]], mao: [[0, SK]] }); objN(e, 1, URSO).virada = true; objN(e, 1, HG).virada = true; jogaTerra(e, SK); resolveTudo(e, mira(e, URSO));
  igual(objN(e, 0, SK).virada, true); andaAte(e, 'manutencao'); igual([e.turno.ativo, objN(e, 1, URSO).virada, objN(e, 1, HG).virada], [1, true, false]);
});
prova(MI, '{U},{T}: olha o topo do jogador alvo, só com duas permanentes azuis; o grimório não muda', () => {
  const faz = (azuis: number) => { const e = cena({ campo: [...terrenos(1, 0, 'Island'), [0, MI], ...Array(azuis).fill([0, 'Storm Crow'])] }); M.avancar(e); return e; };
  igual(quantas(faz(1), MI), 0); const e = faz(2), g = e.jogs[1].zonas.grimorio.slice(); ultima(e, MI); resolveTudo(e); igual([e.jogs[1].zonas.grimorio, objN(e, 0, MI).virada], [g, true]);
});
const mato = (sim: boolean, pega: boolean) => {
  const e = cena({ mao: [[0, FT]] }); for (const n of [URSO, 'Forest', HG, SOL, LB]) e.por(0, n, { zona: 'grimorio' }); const g = e.jogs[0].zonas.grimorio, nomes = (l: number[]) => l.map(i => e.objs[i].n); jogaTerra(e, FT);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim ? 'sim' : 'nao')) : p.tipo === 'destino' ? p.ops.findIndex((o: any) => (o.id !== undefined) === pega) : -1);
  return [nomes(g.slice(-1)), nomes(g.slice(0, 5)).filter(n => n !== 'Wastes').sort()];
};
prova(FT, 'pode olhar cinco: a básica fica no topo e o resto vai ao fundo; sem pegar, as cinco vão; sem olhar, nada muda', () => {
  igual(mato(true, true), [['Forest'], [URSO, HG, LB, SOL].sort()]); igual(mato(true, false), [['Wastes'], [URSO, HG, LB, SOL, 'Forest'].sort()]); igual(mato(false, false), [[LB], []]);
});
prova(HS, '{7}: vira Espírito 0/0 com sete marcadores, uma vez só', () => {
  const e = cena({ campo: [...terrenos(14), [0, HS]] }); M.avancar(e); const n = quantas(e, HS); ultima(e, HS); resolveTudo(e); const h = objN(e, 0, HS);
  igual([M.poder(e, h), M.resistencia(e, h), M.temTipo(e, h, 'Creature'), M.temTipo(e, h, 'Artifact'), quantas(e, HS)], [7, 7, true, true, n - 1]);
});
const bateEm = (n: string, lealdade: number | null, campo: any[], dano: number) => {
  for (const alvo of ['jog', 'pw']) {
    const e = cena({ campo: [...campo, [0, n], [1, CF], [1, URSO]] }); objN(e, 1, CF).marc.loyalty = 9; if (lealdade) objN(e, 0, n).marc.loyalty = lealdade; M.avancar(e); const v = e.jogs[1].vida;
    ativa(e, n, quantas(e, n) - 1); const vi: string[] = [];
    resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vi.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => alvo === 'jog' ? o.jog === 1 : o.o !== undefined && e.objs[o.o].n === CF); });
    ok(!vi.includes(URSO), 'criatura não é alvo'); igual([v - e.jogs[1].vida, 9 - objN(e, 1, CF).marc.loyalty], alvo === 'jog' ? [dano, 0] : [0, dano]);
  }
};
prova(SB, '2 de dano em jogador ou planeswalker alvo', () => bateEm(SB, null, [...terrenos(3), ...terrenos(2, 0, 'Swamp')], 2));
prova(SD, '−3: 4 de dano em jogador ou planeswalker alvo', () => bateEm(SD, 5, [], 4));
prova(BC, 'dano de combate a jogador: compra uma por criatura modificada sua (a equipada e a com marcador; a limpa não)', () => {
  const e = cena({ campo: [...terrenos(2), [0, HG], [0, URSO], [0, SO5], [0, BC], [1, URSO]] }); const h = objN(e, 0, HG); objN(e, 0, URSO).marc['+1/+1'] = 1; objN(e, 1, URSO).marc['+1/+1'] = 1;
  M.avancar(e); ultima(e, BC); resolveTudo(e, mira(e, HG)); igual([M.poder(e, h), M.resistencia(e, h)], [5, 5], 'equipada');
  const m = naZona(e, 0, 'mao').length; ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(naZona(e, 0, 'mao').length - m, 2);
});
prova(CA, '+1: descarta uma; só causa 4 de dano se a descartada for vermelha', () => {
  const faz = (c: string) => { const e = cena({ campo: [[0, CA]], mao: [[0, c]] }); leal(e, CA, 5); const v = e.jogs[1].vida; ativa(e, CA, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); return [v - e.jogs[1].vida, naZona(e, 0, 'cemiterio').includes(c)]; };
  igual([faz(LB), faz(URSO)], [[4, true], [0, true]]);
});
prova(GM, 'descartar: 4 de dano em criatura atacante OU bloqueando; fora do combate não tem alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, HG], [1, SO5], [1, URSO]], mao: [[0, GM]] }); M.avancar(e); igual(quantas(e, GM), 0);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); let g = 0;
  while (e.perg && e.perg.tipo !== 'bloquear' && g++ < 20) { const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  const k = e.perg.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id ?? o.b].n === SO5); ok(k >= 0, 'bloqueio ' + JSON.stringify(e.perg.ops)); M.responder(e, k); if (e.perg.tipo === 'bloquear') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'));
  ok(quantas(e, GM) > 0, 'com bloqueio dá para usar'); const vi: string[] = []; ultima(e, GM);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vi.push(...p.ops.map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => e.objs[o.o].n === SO5); });
  igual(vi.sort(), [HG, SO5].sort()); ok(naZona(e, 1, 'cemiterio').includes(SO5));
});
prova(GB, 'no seu turno é criatura 4/4 e todo dano a ele é prevenido; no turno do oponente ele perde lealdade', () => {
  const faz = (ativo: number) => { const e = cena({ campo: [[0, GB], ...terrenos(1, 1)], mao: [[1, LB]] }); objN(e, 0, GB).marc.loyalty = 4; e.turno.ativo = ativo; M.avancar(e);
    if (ativo === 0) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); igual(e.perg.j, 1); conj(e, LB); resolveTudo(e, mira(e, GB)); const o = objN(e, 0, GB); return [o.marc.loyalty, o.dano, M.temTipo(e, o, 'Creature') ? M.poder(e, o) : null]; };
  igual([faz(0), faz(1)], [[4, 0, 4], [1, 0, null]]);
});
