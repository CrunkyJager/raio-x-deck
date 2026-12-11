// src/motor/testes/prova/banco30-lote32.test.ts — T69 lote 32: banco de 30 por frequência (Simic Signet, Iron Myr, Seething
// Song, Dimir Aqueduct, terrenos de dor, Forgotten Cave, Choked Estuary; senhores de Tritão e Zumbi; Mother of Runes; Entomb,
// Utter End, Return to Dust; truques vermelhos). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
// O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG32;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, loga(f)); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** os modos vêm um por pergunta (a segunda traz 'pronto'): pega o primeiro de `ms` ainda oferecido, senão 'pronto' */
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Food');
const comida = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const reserva = (e: any, j = 0) => e.jogs[j].reserva || {};
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (n: string, campo: any[] = []) => { const e = cena({ campo, mao: [[0, n]] }); jogaTerreno(e, n); ok(objN(e, 0, n).virada, 'entra virado'); return e; };
const entraDesvirado = (n: string, campo: any[] = [], f = (_p: any) => -1, mao2: any[] = []) => { const e = cena({ campo, mao: [[0, n], ...mao2] }); jogaTerreno(e, n, f); ok(!objN(e, 0, n).virada, 'entra desvirado'); return e; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const desvira = (o: any) => Object.assign(o, { virada: false });
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
/** o oponente compra n (efeito direto do motor), e as habilidades disparadas resolvem */
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
/** o oponente descarta a carta `n` da mão dele (posta antes com e.por) */
const opDescarta = (e: any, n: string, f = (_p: any) => -1) => { const id = e.por(1, n, { zona: 'mao' }).id; M.descartar(e, 1, [id], { efeito: true }); segue(e); resolveTudo(e, loga(f)); };
const vida = (e: any, j: number) => e.jogs[j].vida;

// ---------- mana ----------
prova('Simic Signet', '{1}, {T}: {G}{U} (paga Cold-Eyed Selkie com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Simic Signet'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Cold-Eyed Selkie']] }); ok(podeConjurar(e, 'Cold-Eyed Selkie'), 'Signet + 2 Wastes pagam {1}{G/U}{G/U}');
  const s = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, 'Cold-Eyed Selkie']] }); ok(!podeConjurar(s, 'Cold-Eyed Selkie'), 'sem o Signet não');
});
prova('Iron Myr', '{T}: {R}', () => { const e = cena({ campo: [[0, 'Iron Myr']] }); ok(tem(pacotes(e, objN(e, 0, 'Iron Myr')), 'R'), '{R}'); });
prova('Seething Song', '{R}{R}{R}{R}{R}', () => {
  const e = cena({ campo: [[0, 'Mountain'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Seething Song']] }); e.cfg.log = true; joga(e, 'Seething Song'); ok(e.log.some((l: string) => /recebe RRRRR/.test(l)), 'RRRRR');
});
prova('Dimir Aqueduct', 'entra virado; devolve um terreno seu à mão; {U}{B}', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Dimir Aqueduct']] }); jogaTerreno(e, 'Dimir Aqueduct', pega(e, 'Forest'));
  const o = objN(e, 0, 'Dimir Aqueduct'); ok(o.virada, 'virado'); ok(naZona(e, 0, 'mao').includes('Forest'), 'Forest voltou'); o.virada = false; ok(pacotes(e, o).some((p: any) => p.U >= 1 && p.B >= 1), '{U}{B} juntos');
});
for (const [t, a, b] of [['Underground River', 'U', 'B'], ['Yavimaya Coast', 'G', 'U']]) {
  prova(t, `{T}: {C}; ou {${a}}/{${b}} com 1 de dano em você`, () => { const e = cena({ campo: [[0, t]] }); ok(tem(pacotes(e, objN(e, 0, t)), 'C', a, b), `C, ${a} e ${b}`); });
}
prova('Underground River', '{B} dói 1 (paga Dark Ritual)', () => { const e = cena({ campo: [[0, 'Underground River']], mao: [[0, 'Dark Ritual']] }); joga(e, 'Dark Ritual'); igual(vida(e, 0), 39); });
prova('Forgotten Cave', 'entra virado; {R}; ciclagem {R}', () => {
  const e = entraVirado('Forgotten Cave'); ok(tem(pacotes(e, desvira(objN(e, 0, 'Forgotten Cave'))), 'R'), '{R}');
  const c = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Forgotten Cave']] }); const m0 = mao(c); ciclar(c, 'Forgotten Cave'); igual(mao(c), m0); ok(naZona(c, 0, 'cemiterio').includes('Forgotten Cave'), 'no cemitério');
});
prova('Choked Estuary', 'revela Island/Swamp da mão: desvirado; senão virado; {U} ou {B}', () => {
  const e = entraVirado('Choked Estuary'); ok(tem(pacotes(e, desvira(objN(e, 0, 'Choked Estuary'))), 'U', 'B'), 'U e B');
  entraDesvirado('Choked Estuary', [], sim, [[0, 'Island']]);
});
// ---------- senhores ----------
prova('Lord of Atlantis', 'outros Tritões +1/+1 e andar na ilha', () => {
  const e = cena({ campo: [[0, 'Lord of Atlantis'], [0, 'Deeproot Elite'], [0, 'Grizzly Bears'], [1, 'Island'], [1, 'Hill Giant']] });
  const d = objN(e, 0, 'Deeproot Elite'); igual(pt(e, d), [2, 2]); igual(pt(e, objN(e, 0, 'Lord of Atlantis')), [2, 2], 'ele não'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'urso não');
  ataca(e, ['Deeproot Elite']); igual(vida(e, 1), 38, 'Hill Giant não bloqueia: oponente tem Island');
});
prova('Undead Warchief', 'Zumbis custam {1} a menos; seus Zumbis +2/+1', () => {
  const e = cena({ campo: [[0, 'Undead Warchief'], [0, 'Gravecrawler'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Cemetery Reaper']] });
  igual(pt(e, objN(e, 0, 'Gravecrawler')), [4, 2]); igual(pt(e, objN(e, 0, 'Undead Warchief')), [3, 2], 'ele também (é Zumbi seu): 1/1 + 2/1');
  ok(podeConjurar(e, 'Cemetery Reaper'), 'Reaper {1}{B}{B} com só BB');
});
prova('Lord of the Undead', 'outros Zumbis +1/+1; {1}{B}, {T}: Zumbi do cemitério para a mão', () => {
  const e = cena({ campo: [[0, 'Lord of the Undead'], [0, 'Gravecrawler'], [1, 'Gravecrawler'], [0, 'Swamp'], [0, 'Wastes']] });
  igual(pt(e, objN(e, 0, 'Gravecrawler')), [3, 2]); igual(pt(e, objN(e, 1, 'Gravecrawler')), [3, 2], 'de qualquer um'); igual(pt(e, objN(e, 0, 'Lord of the Undead')), [2, 2]);
  noCemit(e, 'Cemetery Reaper'); noCemit(e, 'Hill Giant'); M.avancar(e); ativa(e, 'Lord of the Undead'); resolveTudo(e, ou(alvoN(e, 'Cemetery Reaper'), pega(e, 'Cemetery Reaper')));
  ok(naZona(e, 0, 'mao').includes('Cemetery Reaper'), 'Reaper na mão'); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'Giant fica');
});
prova('Mother of Runes', '{T}: criatura sua ganha proteção da cor escolhida', () => {
  const e = cena({ campo: [[0, 'Mother of Runes'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'Mother of Runes');
  resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), (p: any) => p.ops.findIndex((o: any) => o.v === 'R' || o.cor === 'R' || o.c === 'R')));
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.protegeDe(e, b, { cores: 'R' }), 'proteção do vermelho'); ok(!M.protegeDe(e, b, { cores: 'B' }), 'não do preto');
});
// ---------- busca e remoção ----------
prova('Entomb', 'busca qualquer carta e põe no cemitério', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Entomb']] }); noGrim(e, 'Hill Giant'); joga(e, 'Entomb', pega(e, 'Hill Giant'));
  ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'Giant no cemitério'); ok(!naZona(e, 0, 'grimorio').includes('Hill Giant'), 'saiu do grimório');
});
prova('Utter End', 'exila permanente não-terreno alvo', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], ...terrenos(2, 0, 'Wastes'), [1, 'Sol Ring']], mao: [[0, 'Utter End']] }); joga(e, 'Utter End', alvoN(e, 'Sol Ring'));
  ok(naZona(e, 1, 'exilio').includes('Sol Ring'), 'exilado');
});
prova('Return to Dust', 'exila artefato/encantamento alvo; na principal, até mais um', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes'), [1, 'Sol Ring'], [1, 'Underworld Dreams']], mao: [[0, 'Return to Dust']] });
  let k = 0; joga(e, 'Return to Dust', (p: any) => { if (p.tipo !== 'alvo') return -1; if (k++) ok(alvoN(e, 'Sol Ring')(p) < 0, 'o 2º alvo é "outro": não oferece o Sol Ring de novo'); return ou(alvoN(e, 'Sol Ring'), alvoN(e, 'Underworld Dreams'))(p); });
  ok(naZona(e, 1, 'exilio').includes('Sol Ring') && naZona(e, 1, 'exilio').includes('Underworld Dreams'), 'os dois exilados na principal: ' + naZona(e, 1, 'exilio'));
});
// ---------- truques de combate ----------
const urso = (n: string, terr: any[], f?: (e: any) => (p: any) => number) => { const e = cena({ campo: [[0, 'Grizzly Bears'], ...terr], mao: [[0, n]] }); joga(e, n, f ? f(e) : alvoN(e, 'Grizzly Bears')); return { e, b: objN(e, 0, 'Grizzly Bears') }; };
prova('Brute Force', '+3/+3', () => { const { e, b } = urso('Brute Force', [[0, 'Mountain']]); igual(pt(e, b), [5, 5]); });
prova("Titan's Strength", '+3/+1; vidência 1', () => { const { e, b } = urso("Titan's Strength", [[0, 'Mountain']]); igual(pt(e, b), [5, 3]); });
prova('Monstrous Rage', '+2/+0 e Papel de Monstro (+1/+1, atropelar)', () => {
  const { e, b } = urso('Monstrous Rage', [[0, 'Mountain']]); igual(pt(e, b), [5, 3]); ok(M.temKw(e, b, 'atropelar'), 'atropelar'); ok(fichas(e).some((o: any) => o.n === 'Monster Role'), 'Papel');
});
prova('Fists of Flame', 'compra 1; atropelar e +1/+0 por carta comprada no turno', () => {
  const { e, b } = urso('Fists of Flame', [[0, 'Mountain'], [0, 'Wastes']]); igual(mao(e), 1, 'comprou'); igual(pt(e, b), [3, 2], '1 compra neste turno'); ok(M.temKw(e, b, 'atropelar'), 'atropelar');
});
prova('Expedite', 'ímpeto; compra 1', () => { const { e, b } = urso('Expedite', [[0, 'Mountain']]); igual(mao(e), 1, 'comprou'); ok(M.temKw(e, b, 'pressa'), 'ímpeto'); });
prova('Haste Magic', '+3/+1 e ímpeto; exila o topo e pode jogá-lo', () => {
  const { e, b } = urso('Haste Magic', [[0, 'Mountain'], [0, 'Wastes']]); igual(pt(e, b), [5, 3]); ok(M.temKw(e, b, 'pressa'), 'ímpeto'); igual(naZona(e, 0, 'exilio').length, 1, 'topo exilado');
});
prova('Temur Battle Rage', 'golpe duplo; com poder 4+, atropelar', () => {
  const { e, b } = urso('Temur Battle Rage', [[0, 'Mountain'], [0, 'Wastes']]); ok(M.temKw(e, b, 'golpeDuplo'), 'golpe duplo'); ok(!M.temKw(e, b, 'atropelar'), 'sem poder 4');
  const f = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Temur Battle Rage']] }); f.objs[objN(f, 0, 'Hill Giant').id].marc = { '+1/+1': 1 };
  joga(f, 'Temur Battle Rage', alvoN(f, 'Grizzly Bears')); const g = objN(f, 0, 'Grizzly Bears'); ok(M.temKw(f, g, 'golpeDuplo') && M.temKw(f, g, 'atropelar'), 'Giant 4/4: atropelar');
});
// ---------- pedido do SPIRITSEER (motor-faltas-110: a fonte sacrificada vale pela foto, 608.2h) ----------
prova('Tinder Wall', '{R}, sacrifica: 2 de dano na criatura que ela bloqueia', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], [0, 'Tinder Wall'], [0, 'Mountain']] }); e.turno.ativo = 1; const g = objN(e, 1, 'Hill Giant'), w = objN(e, 0, 'Tinder Wall');
  ate(e, 'atacar'); atacaCom(e, g, { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'bloqueadores');
  const fica = (x: any) => x.turno.passo !== 'bloqueadores';
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === w.id), fica); if (!e.perg) M.avancar(e, fica);
  if (e.perg?.tipo === 'bloquear') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), fica); if (!e.perg) M.avancar(e, fica);
  const ops = e.perg.ops.map((o: any, i: number) => [o, i]).filter(([o]: any) => o.a === 'ativar' && o.id === w.id);
  ok(ops.length, 'ativar oferecido: ' + JSON.stringify(e.perg.ops).slice(0, 300));
  M.responder(e, ops[ops.length - 1][1], fica); if (!e.perg) M.avancar(e, fica);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === g.id) : -1);
  ok(naZona(e, 0, 'cemiterio').includes('Tinder Wall'), 'sacrificada'); igual(g.dano, 2, 'gigante levou 2');
  andaAte(e, 'principal2'); igual(e.jogs[0].vida, 40, 'bloqueado: sem dano no jogador'); ok(g.dano === 2, 'ainda com 2 até a limpeza');
});
// ---------- pedidos do SPIRITSEER (motor-faltas-111) ----------
prova('Magda, the Hoardmaster', 'você comete crime: Tesouro virado, uma vez por turno; mirar o que é seu não é crime', () => {
  const e = cena({ campo: [[0, 'Magda, the Hoardmaster'], ...terrenos(3), [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  const tes = () => fichas(e).filter((o: any) => o.n === 'Treasure');
  joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 0)); igual(tes().length, 0, 'Bolt no próprio gigante: nada');
  joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 37); igual(tes().length, 1, 'Bolt no oponente: 1 Tesouro'); ok(tes()[0].virada, 'virado');
  joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 1)); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'urso morreu'); igual(tes().length, 1, 'segundo crime no turno: nada');
});
prova('Unlicensed Hearse', '{T}: exila até duas cartas de UM cemitério; P/R = cartas exiladas com ele', () => {
  const e = cena({ campo: [[0, 'Unlicensed Hearse']] }); noCemit(e, 'Grizzly Bears', 1); noCemit(e, 'Hill Giant', 1); noCemit(e, 'Forest', 0);
  const vistos: string[][] = [];
  M.avancar(e); ativa(e, 'Unlicensed Hearse');
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (vistos.length === 1 ? 'Grizzly Bears' : 'Hill Giant')); });
  ok(vistos[0].includes('Forest'), '1ª escolha: os dois cemitérios'); ok(vistos.length > 1 && !vistos[1].includes('Forest'), '2ª: só o mesmo cemitério: ' + JSON.stringify(vistos));
  ok(naZona(e, 1, 'exilio').includes('Grizzly Bears') && naZona(e, 1, 'exilio').includes('Hill Giant'), 'os dois exilados'); ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'Forest fica');
  igual(pt(e, objN(e, 0, 'Unlicensed Hearse')), [2, 2], '2 exiladas');
});
prova('Reckoner Bankbuster', '{2},{T}, tira carga: compra; sem carga: Tesouro e Piloto 1/1 (tripula com +2); tripular 3', () => {
  const e = cena({ campo: [[0, 'Reckoner Bankbuster', { obj: { marc: { charge: 1 } } }], ...terrenos(2, 0, 'Wastes')] }); const v = objN(e, 0, 'Reckoner Bankbuster');
  const m0 = mao(e); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === v.id && o.k === 0); ok(k >= 0, 'ativar oferecido');
  M.responder(e, k, (x: any) => x.turno.passo !== 'principal1'); resolveTudo(e); igual(mao(e) - m0, 1, 'comprou');
  ok(fichas(e).some((o: any) => o.n === 'Treasure'), 'Tesouro'); const p = fichas(e).find((o: any) => (M.dadoDe(e, o).sub || []).includes('Pilot')); ok(p, 'Piloto'); igual(pt(e, p), [1, 1]);
  M.avancar(e); const c = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === v.id); ok(c >= 0, 'Piloto (1 + 2) tripula 3 sozinho: ' + JSON.stringify(e.perg.ops).slice(0, 300));
  M.responder(e, c, (x: any) => x.turno.passo !== 'principal1'); resolveTudo(e, (q: any) => q.ops.findIndex((o: any) => (o.o ?? o.id) === p.id)); ok(p.virada, 'o Piloto virou'); ok(M.temTipo(e, v, 'Creature'), 'tripulado');
});
