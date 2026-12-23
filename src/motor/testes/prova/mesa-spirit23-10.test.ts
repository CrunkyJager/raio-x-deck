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
