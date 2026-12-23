// src/motor/testes/prova/mesa-spirit23-10.test.ts — SPIRITSEER nuvem 23/12: cartas novas das mais jogadas (EDHREC), lote 10.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, alvoObj, ativa, mais1, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', OR = 'Ornithopter', LB = 'Lightning Bolt';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const veneno = (e: any, j: number) => { const m = /"(poison|veneno)":(\d+)/.exec(JSON.stringify(e.jogs[j])); return m ? +m[2] : 0; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : -1;
const prende = (e: any, eq: string, cri: string) => { const s = objN(e, 0, eq), u = objN(e, 0, cri); s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; };
const ataca = (e: any, ns: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };

// ── Eclipsed Steppe ──
const ES = 'Eclipsed Steppe';
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); return objN(e, 0, n); };
prova(ES, 'entra virado a menos que você controle dois ou mais terrenos básicos (com um básico: virado; com dois: desvirado)', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, ES], [0, OR]] }); e.turno.feito = false; ok(jogaTerreno(e, ES).virada, 'um básico: virado');
  const d = cena({ campo: [[0, 'Plains'], [0, 'Swamp']], mao: [[0, ES], [0, OR]] }); d.turno.feito = false; ok(!jogaTerreno(d, ES).virada, 'dois básicos: desvirado');
  const n = cena({ campo: [[0, 'Prairie Stream'], [0, 'Sunken Hollow']], mao: [[0, ES], [0, OR]] }); n.turno.feito = false; ok(jogaTerreno(n, ES).virada, 'dois não-básicos (mesmo com tipo Planície) não contam');
});
prova(ES, '{T}: Add {W} or {B} (é Plains Swamp)', () => {
  const o = objN(cena({ campo: [[0, ES]] }), 0, ES); const d = M.dadoDe(cena({ campo: [[0, ES]] }), o);
  igual(d.atv[0].fx[0].prod, ['W', 'B']);
  const e = cena({ campo: [[0, ES], [0, 'Plains'], [1, GB]], mao: [[0, 'Doom Blade'], [0, OR]] }); ok(podeConjurar(e, 'Doom Blade'), 'paga {1}{B} com ela');
});

// ── Reyav, Master Smith ──
const RE = 'Reyav, Master Smith';
prova(RE, 'criatura sua equipada ataca: ganha golpe duplo até o fim do turno (Bonesplitter: 4 + 4)', () => {
  const e = cena({ campo: [[0, RE], [0, GB], [0, 'Bonesplitter']] }); prende(e, 'Bonesplitter', GB);
  ataca(e, [GB]); igual(vida(e, 1), 40 - 8, 'Urso 4/2 bate duas vezes');
});
prova(RE, 'criatura sua encantada ataca: ganha golpe duplo (Ancestral Mask)', () => {
  const e = cena({ campo: [[0, RE], [0, GB], [0, 'Ancestral Mask']] }); prende(e, 'Ancestral Mask', GB);
  const p = M.poder(e, objN(e, 0, GB)); ataca(e, [GB]); igual(vida(e, 1), 40 - 2 * p, 'bate duas vezes');
});
prova(RE, 'controle: criatura sem Aura nem Equipamento ataca e não ganha golpe duplo (nem a própria Reyav)', () => {
  const e = cena({ campo: [[0, RE], [0, GB]] }); ataca(e, [GB, RE]); igual(vida(e, 1), 40 - 2 - 2, 'uma vez cada');
});

// ── Quietus Spike ──
const QS = 'Quietus Spike';
prova(QS, 'a equipada tem toque mortífero (mata o Hill Giant que bloqueia)', () => {
  const e = cena({ campo: [[0, QS], [0, GB], [1, HG]] }); prende(e, QS, GB); ok(M.temKw(e, objN(e, 0, GB), 'toqueMortifero'), 'toque mortífero');
  ataca(e, [GB], (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(!noCampo(e, 1).includes(HG), 'bloqueador morreu');
});
prova(QS, 'a equipada causa dano de combate a jogador: ele perde metade da vida, arredondada para cima (40 → 38 → perde 19)', () => {
  const e = cena({ campo: [[0, QS], [0, GB]] }); prende(e, QS, GB); ataca(e, [GB]); igual(vida(e, 1), 19);
  const f = cena({ campo: [[0, QS], [0, GB]] }); prende(f, QS, GB); f.jogs[1].vida = 41; ataca(f, [GB]); igual(vida(f, 1), 19, '39 - 20 (para cima)');
});
prova(QS, 'Equip {3}: prende na criatura com três manas; controle: sem estar presa não há perda de metade', () => {
  const e = cena({ campo: [[0, QS], [0, GB], ...terrenos(3, 0, 'Wastes')], mao: [[0, OR]] }); M.avancar(e); ativa(e, QS); resolveTudo(e, alvoN(e, GB));
  ok(M.temKw(e, objN(e, 0, GB), 'toqueMortifero'), 'equipada');
  const c = cena({ campo: [[0, QS], [0, GB]] }); ataca(c, [GB]); igual(vida(c, 1), 38, 'só o dano');
});

// ── Iron Spider, Stark Upgrade ──
const IS = 'Iron Spider, Stark Upgrade';
prova(IS, 'vigilância; {T}: um +1/+1 em cada criatura artefato e/ou Veículo seu (não na criatura comum nem no artefato que não é criatura)', () => {
  const e = cena({ campo: [[0, IS], [0, OR], [0, 'Smuggler\'s Copter'], [0, GB], [0, 'Sol Ring'], [1, 'Ornithopter']], mao: [[0, 'Forest']] });
  ok(M.temKw(e, objN(e, 0, IS), 'vigilancia'), 'vigilância'); M.avancar(e); ativa(e, IS, 0); resolveTudo(e);
  igual([IS, OR, 'Smuggler\'s Copter', GB, 'Sol Ring'].map(n => mais1(objN(e, 0, n))), [1, 1, 1, 0, 0]);
  igual(mais1(objN(e, 1, OR)), 0, 'o do oponente não');
});
prova(IS, '{2}, tirar dois +1/+1 de entre seus artefatos: compra uma carta', () => {
  const e = cena({ campo: [[0, IS], [0, OR], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] });
  (objN(e, 0, IS).marc as any)['+1/+1'] = 1; (objN(e, 0, OR).marc as any)['+1/+1'] = 1; e.vCamada = (e.vCamada || 0) + 1;
  const m0 = mao(e); M.avancar(e); ativa(e, IS, 1); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined || o.o !== undefined));
  igual(mao(e), m0 + 1, 'comprou'); igual(mais1(objN(e, 0, IS)) + mais1(objN(e, 0, OR)), 0, 'tirou os dois');
  const c = cena({ campo: [[0, IS], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] }); (objN(c, 0, IS).marc as any)['+1/+1'] = 1; M.avancar(c);
  ok(!c.perg.ops.some((o: any) => o.a === 'ativar' && c.objs[o.id].n === IS && o.k === 1), 'com um marcador só não ativa');
});

// ── Venerated Rotpriest ──
const VR = 'Venerated Rotpriest';
prova(VR, 'toxic 1: dano de combate ao jogador dá um marcador de veneno', () => {
  const e = cena({ campo: [[0, VR]] }); ataca(e, [VR]); igual(veneno(e, 1), 1); igual(vida(e, 1), 39);
});
prova(VR, 'criatura sua vira alvo de mágica (Giant Growth meu): o oponente alvo ganha um veneno', () => {
  const e = cena({ campo: [[0, VR], [0, GB], [0, 'Forest']], mao: [[0, 'Giant Growth']] }); joga(e, 'Giant Growth', ou(alvoN(e, GB), alvoJ(1)));
  igual(veneno(e, 1), 1, 'um veneno');
});
prova(VR, 'mágica do oponente mirando criatura minha também conta; controle: habilidade (Prodigal Pyromancer) não', () => {
  const e = cena({ campo: [[0, VR], [0, HG], [1, 'Mountain']], mao: [] }); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conj(e, LB); alvoObj(e, HG); resolveTudo(e, alvoJ(1)); igual(veneno(e, 1), 1, 'o Bolt dele mirou o meu Gigante');
  const c = cena({ campo: [[0, VR], [0, HG], [1, 'Prodigal Pyromancer']], mao: [] }); c.turno.ativo = 1; M.avancar(c);
  ativa(c, 'Prodigal Pyromancer'); resolveTudo(c, ou(alvoN(c, HG), alvoJ(1))); igual(veneno(c, 1), 0, 'habilidade não é mágica');
});

// ── Vein Ripper ──
const VP = 'Vein Ripper';
prova(VP, 'voar; criatura morre (minha ou dele): o oponente alvo perde 2 e eu ganho 2', () => {
  const e = cena({ campo: [[0, VP], [0, 'Mountain'], [0, 'Mountain'], [0, GB], [1, 'Llanowar Elves']], mao: [[0, LB], [0, 'Shock']] });
  ok(M.temKw(e, objN(e, 0, VP), 'voar'), 'voar');
  joga(e, LB, ou(alvoN(e, 'Llanowar Elves', 1), alvoJ(1))); igual([vida(e, 0), vida(e, 1)], [42, 38], 'a dele morreu');
  joga(e, 'Shock', ou(alvoN(e, GB, 0), alvoJ(1))); igual([vida(e, 0), vida(e, 1)], [44, 36], 'a minha morreu');
});
prova(VP, 'resguardo—sacrificar uma criatura: Murder do oponente sem criatura para sacrificar é anulada', () => {
  ok(M.temKw(cena({ campo: [[0, VP]] }), objN(cena({ campo: [[0, VP]] }), 0, VP), 'resguardo'), 'resguardo');
  const e = cena({ campo: [[0, VP], ...terrenos(3, 1, 'Swamp')], mao: [] }); e.por(1, 'Murder', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conj(e, 'Murder'); alvoObj(e, VP); resolveTudo(e, alvoJ(1));
  ok(noCampo(e, 0).includes(VP), 'não pôde pagar: anulada'); ok(naZona(e, 1, 'cemiterio').includes('Murder'));
});
prova(VP, 'resguardo pago: o oponente sacrifica o Urso; Urso e Ripper morrem e cada morte drena 2', () => {
  const e = cena({ campo: [[0, VP], ...terrenos(3, 1, 'Swamp'), [1, GB]], mao: [] }); e.por(1, 'Murder', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conj(e, 'Murder'); alvoObj(e, VP);
  resolveTudo(e, ou(alvoJ(1), (p: any) => p.j === 1 && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true || (o.id !== undefined && e.objs[o.id]?.n === GB) || (o.o !== undefined && e.objs[o.o]?.n === GB)) : -1));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'sacrificou'); ok(naZona(e, 0, 'cemiterio').includes(VP), 'Murder resolveu');
  igual([vida(e, 0), vida(e, 1)], [44, 36], 'duas mortes');
});

// ── Repulsive Mutation ──
const RM = 'Repulsive Mutation';
prova(RM, 'X=3: três +1/+1 na criatura alvo minha (a parte de anular está em falta)', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...terrenos(3, 0, 'Wastes'), [0, 'Forest'], [0, 'Island']], mao: [[0, RM]] }); e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RM && (o.x === undefined || o.x === 3));
  const l: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.x === 3 || o.v === 3); if (p.tipo === 'alvo' && !l.length) l.push(...p.ops.map((o: any) => e.objs[o.o]?.n)); return alvoN(e, GB, 0)(p); });
  igual(mais1(objN(e, 0, GB)), 3); ok(!l.includes(HG), 'criatura dele não é alvo: ' + l);
});

// ── Gleeful Arsonist ──
const GA = 'Gleeful Arsonist';
prova(GA, 'oponente conjura mágica não-criatura: causa dano igual ao poder a ele; controle: criatura e mágica minha não', () => {
  const e = cena({ campo: [[0, GA], ...terrenos(2, 1, 'Forest'), ...terrenos(5, 1, 'Island')], mao: [] });
  e.por(1, 'Divination', { zona: 'mao' }); e.por(1, GB, { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conj(e, 'Divination'); resolveTudo(e); igual(vida(e, 1), 39, 'Divination: 1 de dano');
  const k = cena({ campo: [[0, GA], ...terrenos(2, 1, 'Forest')], mao: [] }); k.por(1, GB, { zona: 'mao' }); k.turno.ativo = 1; M.avancar(k);
  conj(k, GB); resolveTudo(k); ok(noCampo(k, 1).includes(GB), 'Urso entrou'); igual(vida(k, 1), 40, 'criatura não');
  const c = cena({ campo: [[0, GA], ...terrenos(3, 0, 'Island')], mao: [[0, 'Divination']] }); joga(c, 'Divination'); igual(vida(c, 1), 40, 'a minha não');
});
prova(GA, 'imortal: morre sem marcador e volta com +1/+1 (2/3): agora causa 2', () => {
  const e = cena({ campo: [[0, GA], [0, 'Mountain']], mao: [[0, LB]] }); joga(e, LB, alvoN(e, GA, 0));
  const g = objN(e, 0, GA); ok(g, 'voltou'); igual(mais1(g), 1); igual(M.poder(e, g), 2);
  e.por(1, 'Divination', { zona: 'mao' }); for (let k = 0; k < 3; k++) e.por(1, 'Island');
  e.turno.ativo = 1; e.perg = null!; M.avancar(e); conj(e, 'Divination'); resolveTudo(e); igual(vida(e, 1), 38, '2 de dano');
});

// ── Nykthos Paragon ──
const NP = 'Nykthos Paragon';
prova(NP, 'ganho 3 de vida: pode pôr três +1/+1 em cada criatura minha (só uma vez por turno)', () => {
  const e = cena({ campo: [[0, NP], [0, GB], [1, HG]], mao: [[0, OR]] }); M.ganharVida(e, 0, 3); e.perg = null!; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, sim);
  igual([mais1(objN(e, 0, NP)), mais1(objN(e, 0, GB)), mais1(objN(e, 1, HG))], [3, 3, 0]);
  M.ganharVida(e, 0, 2); e.perg = null!; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, sim); igual(mais1(objN(e, 0, GB)), 3, 'segunda vez no turno: nada');
});
prova(NP, '"you may": recusando a primeira, a segunda vida do turno ainda põe; controle: vida do oponente não', () => {
  const e = cena({ campo: [[0, NP], [0, GB]], mao: [[0, OR]] });
  const nao = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false) : -1;
  M.ganharVida(e, 0, 3); e.perg = null!; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, nao); igual(mais1(objN(e, 0, GB)), 0, 'recusou');
  M.ganharVida(e, 0, 2); e.perg = null!; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, sim); igual(mais1(objN(e, 0, GB)), 2, 'agora pôs 2');
  M.ganharVida(e, 1, 4); e.perg = null!; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, sim); igual(mais1(objN(e, 0, GB)), 2, 'oponente ganhou: nada');
});

// ── Drift of Phantasms ──
const DP = 'Drift of Phantasms';
prova(DP, 'defensor e voar (0/5, não ataca)', () => {
  const e = cena({ campo: [[0, DP], [0, GB]] }); const d = objN(e, 0, DP); ok(M.temKw(e, d, 'defensor') && M.temKw(e, d, 'voar'));
  ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id]?.n === GB), 'o Urso pode'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === d.id), 'o Drift não ataca');
});
prova(DP, 'transmutar {1}{U}{U}: descarta e busca carta de VM 3 para a mão (Divination sim; Grizzly Bears não)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, DP], [0, OR]] }); e.por(0, 'Divination', { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' });
  const vistos: string[] = []; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === DP);
  resolveTudo(e, (p: any) => { const k = p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === 'Divination') || (o.o !== undefined && e.objs[o.o]?.n === 'Divination')); if (k >= 0) p.ops.forEach((o: any) => vistos.push(e.objs[o.id ?? o.o]?.n)); return k; });
  ok(naZona(e, 0, 'mao').includes('Divination'), 'Divination na mão'); ok(!naZona(e, 0, 'mao').includes(GB), 'Urso ficou'); ok(naZona(e, 0, 'cemiterio').includes(DP), 'descartada'); ok(!vistos.includes(GB), 'VM 2 não: ' + vistos);
});
