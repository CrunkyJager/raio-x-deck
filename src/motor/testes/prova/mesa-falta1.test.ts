// src/motor/testes/prova/mesa-falta1.test.ts — consertos da fila "falta" (WRAITHSEER nuvem, 16/12): cartas que o banco
// anotava como "falta" e que uma peça genérica do motor/formato passou a cobrir. O esperado vem do texto Oracle (Scryfall).
import { prova, cena, M, ok, igual, ativa, resolveTudo, noCampo, objN, andaAte, conj, naZona, ate, atacaCom, fecha } from './ajuda';
const OT = 'Ornithopter', SOL = 'Sol Ring', GB = 'Grizzly Bears';
const xsDe = (xs: number[][]) => (p: any) => { if (p.tipo === 'x') xs.push(p.ops.map((o: any) => o.v)); return -1; };
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const alvosN = (e: any, ...ns: string[]) => (p: any) => p.tipo !== 'alvo' ? -1 : p.ops.findIndex((o: any) => o.o !== undefined && ns.includes(e.objs[o.o].n) && !e.objs[o.o]._ja && (e.objs[o.o]._ja = 1));

// ---------- família "exatamente X alvos" (min 'X'): o teto do X são os alvos possíveis ----------
const DY = 'Dyfed, the Guiding Hand';
prova(DY, '−X: desvire X artefatos alvo (exatamente X): X=2 desvira os dois virados; o X não passa do número de artefatos; criatura não é alvo', () => {
  const e = cena({ campo: [[0, DY], [0, SOL], [0, OT], [0, GB]] }); objN(e, 0, DY).marc.loyalty = 4;
  for (const n of [SOL, OT, GB]) objN(e, 0, n).virada = true;
  const xs: number[][] = []; e.perg = null!; M.avancar(e); ativa(e, DY, 1); resolveTudo(e, ou(xsDe(xs), xis(2), alvosN(e, SOL, OT)));
  ok(xs.length === 1 && Math.max(...xs[0]) === 2, 'X até 2 (dois artefatos), não até a lealdade 4: ' + JSON.stringify(xs));
  ok(!objN(e, 0, SOL).virada && !objN(e, 0, OT).virada, 'os dois artefatos desviraram'); ok(objN(e, 0, GB).virada, 'o Urso continua virado');
  igual(objN(e, 0, DY).marc.loyalty, 2, 'lealdade 4 − 2');
});
prova(DY, '+1: cria duas Pedras de Poder viradas (controle do que já saía certo)', () => {
  const e = cena({ campo: [[0, DY]] }); objN(e, 0, DY).marc.loyalty = 4; e.perg = null!; M.avancar(e); ativa(e, DY, 0); resolveTudo(e);
  igual(noCampo(e, 0).filter((n: string) => n === 'Powerstone').length, 2, 'duas Powerstone'); igual(objN(e, 0, DY).marc.loyalty, 5);
});

// ---------- família "pode escolher não desvirar" (est podeNaoDesvirar; storage lands) ----------
// cena no passo de desvirar do meu turno; quer = a resposta ao "desvira?"; volta as perguntas feitas
const naDesvirada = (campo: any[], quer: boolean) => {
  const e = cena({ campo, passo: 'desvirar' }); e.turno.feito = false; const pergs: string[] = [];
  andaAte(e, 'principal1', (p: any) => { if (p.tipo === 'talvez' && p.ctx && p.ctx.op === 'desvirar') { pergs.push(e.objs[p.ctx.id].n); return p.ops.findIndex((o: any) => (o.a === 'sim') === quer); } return -1; });
  M.avancar(e); resolveTudo(e); return { e, pergs };
};
const armaz = (o: any) => (o.marc as any)?.storage || 0;
for (const [n, cor] of [['Sand Silos', 'U'], ['Hollow Trees', 'G'], ['Icatian Store', 'W'], ['Bottomless Vault', 'B'], ['Dwarven Hold', 'R']]) {
  prova(n, `pode escolher não desvirar: fica virada e a manutenção põe 1 marcador de armazenamento; desvirando, nenhum; {T}, tira 2: {${cor}}{${cor}}`, () => {
    const f = naDesvirada([[0, n, { virada: true }], [0, 'Island', { virada: true }]], false); const o = objN(f.e, 0, n);
    igual(f.pergs, [n], 'pergunta só pela terra de armazenamento (a Ilha desvira sem perguntar)'); ok(o.virada, 'escolhi não desvirar: continua virada'); igual(armaz(o), 1, 'virada na manutenção: +1 marcador');
    ok(!objN(f.e, 0, 'Island').virada, 'a Ilha desvirou');
    const g = naDesvirada([[0, n, { virada: true }]], true); const q = objN(g.e, 0, n); ok(!q.virada, 'escolhi desvirar'); igual(armaz(q), 0, 'desvirada: sem marcador');
    const h = cena({ campo: [[0, n]] }); const t = objN(h, 0, n); (t.marc as any).storage = 2;
    const ps = M.fontesDeMana(h, 0).filter((x: any) => x.id === t.id).flatMap((x: any) => x.pacotes);
    ok(ps.some((p: any) => p[cor] === 2), `com 2 marcadores dá {${cor}}{${cor}}: ` + JSON.stringify(ps));
  });
}

// ---------- família "ficha Piloto que sela/tripula com 2 de poder a mais" (est tripulaComMais/selaComMais na ficha) ----------
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const piloto = (e: any) => fichas(e).find((o: any) => (M.dadoDe(e, o).sub || []).includes('Pilot'));
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const soEle = (e: any, p: any) => (q: any) => { const k = q.ops.findIndex((o: any) => (o.o ?? o.id) === p.id); return k >= 0 ? k : q.ops.findIndex((o: any) => o.a === 'pronto'); };
// o Piloto sozinho tripula 3 (Rolling Hamsphere) e, se selar, sela 3 (Caustic Bronco); poder dele continua 1
const confereP = (e: any, p: any, sela: boolean) => {
  ok(p, 'Piloto criado'); igual([M.poder(e, p), M.resistencia(e, p)], [1, 1], 'Piloto 1/1'); ok(!M.dadoDe(e, p).cores, 'incolor');
  igual(podeAtivar(e, 'Caustic Bronco'), sela, sela ? 'sela 3 sozinho (1 + 2)' : 'não sela: só tripula com mais');
  ok(podeAtivar(e, 'Rolling Hamsphere'), 'tripula 3 sozinho (1 + 2)'); ativa(e, 'Rolling Hamsphere'); resolveTudo(e, soEle(e, p));
  ok(M.temTipo(e, objN(e, 0, 'Rolling Hamsphere'), 'Creature'), 'Veículo tripulado'); ok(p.virada, 'o Piloto virou'); ok(!objN(e, 0, 'Caustic Bronco').virada, 'só o Piloto: o Bronco (2) não ajudou');
};
const VEIC = [[0, 'Rolling Hamsphere'], [0, 'Caustic Bronco']];
for (const [n, t] of [['Rocky Roads', 'Mountain'], ['Reef Roads', 'Island'], ['Wild Roads', 'Forest'], ['Foul Roads', 'Swamp']]) {
  prova(n, '{1}{X},{T}, sacrifique: Piloto 1/1 incolor que sela Montarias e tripula Veículos como se tivesse 2 de poder a mais', () => {
    const e = cena({ campo: [[0, n], [0, t], [0, 'Wastes'], ...VEIC] }); M.avancar(e); ativa(e, n, 0); resolveTudo(e);
    ok(!noCampo(e, 0).includes(n), 'sacrificou a terra'); confereP(e, piloto(e), true);
  });
}
prova('Shorikai, Genesis Engine', '{1},{T}: compra duas, descarta uma e cria Piloto 1/1 que TRIPULA como se tivesse 2 de poder a mais (selar não)', () => {
  const e = cena({ campo: [[0, 'Shorikai, Genesis Engine'], [0, 'Wastes'], ...VEIC] }); const m = e.jogs[0].zonas.mao.length; M.avancar(e); ativa(e, 'Shorikai, Genesis Engine', 0); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length, m + 1, 'compra 2, descarta 1'); confereP(e, piloto(e), false);
});
prova("Valor's Flagship", 'ciclar {X}{2}{W}: com X=1, um Piloto 1/1 que sela e tripula como se tivesse 2 de poder a mais', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], ...VEIC], mao: [[0, "Valor's Flagship"]] }); M.avancar(e);
  const k = e.perg.ops.findIndex((q: any) => (q.a === 'ciclar' || q.a === 'ativar') && e.objs[q.id].n === "Valor's Flagship"); ok(k >= 0, 'cicla');
  M.responder(e, k); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1);
  igual(fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Pilot')).length, 1, 'X=1: um Piloto'); confereP(e, piloto(e), true);
});

// ---------- Resourceful Defense (família "os marcadores que ela tinha": moverMarcador de doEvento, como The Ozolith) ----------
const RD = 'Resourceful Defense';
prova(RD, 'uma permanente minha com marcadores sai do campo: os marcadores dela (todos os tipos) vão para a permanente alvo minha', () => {
  const e = cena({ campo: [[0, RD], [0, GB], [0, 'Hill Giant'], [1, 'Llanowar Elves']] }); const u = objN(e, 0, GB); (u.marc as any)['+1/+1'] = 2; (u.marc as any).charge = 1;
  const alvos: string[] = []; e.perg = null!; M.mover(e, u.id, 'cemiterio'); M.avancar(e);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; alvos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant'); });
  const g = objN(e, 0, 'Hill Giant'); igual([(g.marc as any)['+1/+1'], (g.marc as any).charge], [2, 1], 'os 2 +1/+1 e o de carga foram para o Gigante');
  ok(!alvos.includes('Llanowar Elves'), 'só permanente minha é alvo: ' + alvos);
  const f = cena({ campo: [[0, RD], [0, GB], [0, 'Hill Giant']] }); let perg = 0; f.perg = null!; M.mover(f, objN(f, 0, GB).id, 'cemiterio'); M.avancar(f); resolveTudo(f, (p: any) => { if (p.tipo === 'alvo') perg++; return -1; });
  igual(perg, 0, 'sem marcadores: não dispara'); igual((objN(f, 0, 'Hill Giant').marc as any)['+1/+1'] || 0, 0);
});
prova(RD, '{4}{W}: move quantos marcadores quiser de uma permanente minha alvo para uma segunda (controle do que já saía certo)', () => {
  const e = cena({ campo: [[0, RD], [0, GB], [0, 'Hill Giant'], ...Array(5).fill([0, 'Plains'])] }); (objN(e, 0, GB).marc as any)['+1/+1'] = 3;
  e.perg = null!; M.avancar(e); ativa(e, RD, 0);
  const segundo: string[] = []; let k = 0;
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const n = [GB, 'Hill Giant'][k++]; if (k === 2) segundo.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); });
  ok(!segundo.includes(GB), 'o segundo alvo é outra permanente: ' + segundo); ok(((objN(e, 0, 'Hill Giant').marc as any)['+1/+1'] || 0) >= 1, 'marcadores passaram para o Gigante');
});

// ---------- Mantle of the Ancients (família "volta ao campo presa a…": anexarA aceita Equipamento) ----------
const MA = 'Mantle of the Ancients';
prova(MA, 'entra: Auras e/ou Equipamentos alvo do meu cemitério voltam presos à criatura encantada; +1/+1 por Aura e Equipamento presos a ela', () => {
  const e = cena({ campo: [[0, GB], ...Array(5).fill([0, 'Plains'])], mao: [[0, MA]] });
  for (const n of ['Rancor', 'Bonesplitter', 'Spider Umbra']) e.por(0, n, { zona: 'cemiterio' }); e.por(1, 'Swiftfoot Boots', { zona: 'cemiterio' });
  const vistos: string[] = []; M.avancar(e); conj(e, MA);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; if (p.ctx && p.ctx.de !== undefined && e.objs[p.ctx.de].n === MA && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].zona === 'cemiterio')) { for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); const k = p.ops.findIndex((o: any) => o.o !== undefined && ['Rancor', 'Bonesplitter'].includes(e.objs[o.o].n) ); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); });
  const u = objN(e, 0, GB), presos = M.anexosDe(e, u).map((x: any) => x.n).sort();
  igual(presos, ['Bonesplitter', MA, 'Rancor'], 'Rancor e Bonesplitter voltaram presos ao Urso'); ok(!vistos.includes('Swiftfoot Boots') && vistos.includes('Spider Umbra'), 'só do MEU cemitério: ' + vistos); ok(naZona(e, 0, 'cemiterio').includes('Spider Umbra'), 'a que não escolhi fica');
  igual([M.poder(e, u), M.resistencia(e, u)], [2 + 2 + 2 + 3, 2 + 0 + 3], 'Urso 2/2 + Rancor (+2/+0) + Bonesplitter (+2/+0) + Mantle (+3/+3 por três presos)');
});

// ---------- família "dano como se não estivesse bloqueada" (kw danoComoNaoBloqueada, 510.1c) ----------
const ZIL = 'Invasion of Ikoria';
const comZil = (campo: any[]) => { const e = cena({ campo: [[0, ZIL, { obj: { face: 0 } }], ...campo] }); e.vCamada = (e.vCamada || 0) + 1; return e; };   // a face posta à mão: refaz as camadas
const atacaBloq = (e: any, n: string, bloq: string, sim: boolean) => {
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); const pergs: string[] = [];
  andaAte(e, 'principal2', (p: any) => {
    if (p.tipo === 'bloquear') { const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === bloq); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }
    if (p.tipo === 'talvez' && p.ctx && p.ctx.op === 'comoNaoBloqueada') { pergs.push(e.objs[p.ctx.id].n); return p.ops.findIndex((o: any) => (o.a === 'sim') === sim); }
    return -1; });
  return pergs;
};
prova(ZIL, 'Zilortha (face de trás): cada criatura não-Humana minha bloqueada pode causar o dano de combate como se não estivesse bloqueada; Humano não', () => {
  const e = comZil([[0, 'Colossal Dreadmaw'], [1, 'Hill Giant']]); objN(e, 0, 'Colossal Dreadmaw').doente = false;
  const p = atacaBloq(e, 'Colossal Dreadmaw', 'Hill Giant', true); igual(p, ['Colossal Dreadmaw'], 'perguntou pelo Dreadmaw'); igual(e.jogs[1].vida, 34, 'os 6 no jogador');
  ok(noCampo(e, 1).includes('Hill Giant'), 'o Gigante bloqueador não levou dano');
  const f = comZil([[0, 'Colossal Dreadmaw'], [1, 'Hill Giant']]); objN(f, 0, 'Colossal Dreadmaw').doente = false;
  atacaBloq(f, 'Colossal Dreadmaw', 'Hill Giant', false); igual(f.jogs[1].vida, 37, 'escolhi não: letal (3) no bloqueador, o resto atropela'); ok(!noCampo(f, 1).includes('Hill Giant'), 'o Gigante morreu');
  const h = comZil([[0, 'Boros Swiftblade'], [1, GB]]); objN(h, 0, 'Boros Swiftblade').doente = false; const q = atacaBloq(h, 'Boros Swiftblade', GB, true);
  igual(q, [], 'Humano (Boros Swiftblade) não pergunta'); igual(h.jogs[1].vida, 40, 'o dano do Humano fica no bloqueador');
});
prova('Garruk, Savage Herald', '−7: até o fim do turno minhas criaturas ganham "pode causar o dano de combate como se não estivesse bloqueada"; a do oponente não', () => {
  const e = cena({ campo: [[0, 'Garruk, Savage Herald'], [0, 'Colossal Dreadmaw'], [1, 'Hill Giant']] }); objN(e, 0, 'Garruk, Savage Herald').marc.loyalty = 7; objN(e, 0, 'Colossal Dreadmaw').doente = false;
  e.perg = null!; M.avancar(e); ativa(e, 'Garruk, Savage Herald', 2); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, 'Colossal Dreadmaw'), 'danoComoNaoBloqueada'), 'o Dreadmaw ganhou'); ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'danoComoNaoBloqueada'), 'a do oponente não');
  atacaBloq(e, 'Colossal Dreadmaw', 'Hill Giant', true); igual(e.jogs[1].vida, 34, 'bloqueado, os 6 foram no jogador');
});
