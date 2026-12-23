// src/motor/testes/prova/mesa-spirit23-49.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const SW = 'Swamp', IS = 'Island', FO = 'Forest', MT = 'Mountain', PL = 'Plains', GB = 'Grizzly Bears', HG = 'Hill Giant';
const sim = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;
const nao = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === false || o.a === 'nao' || o.nao) : -1;
/** anda do meu turno até a minha próxima manutenção (passa o turno do oponente) e para na principal 1 */
const minhaManut = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', f); };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const e2 = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ── Forgotten Creation ({3}{U} Zombie Horror 3/3, furtividade) ──
const FC = 'Forgotten Creation';
prova(FC, 'Skulk: 3/3 com furtividade', () => {
  const e = cena({ campo: [[0, FC]] }); const o = objN(e, 0, FC); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'furtividade'));
});
prova(FC, 'At the beginning of your upkeep, you may discard all the cards in your hand. If you do, draw that many cards: 3 na mão, descarto as 3 e compro 3', () => {
  const e = cena({ campo: [[0, FC]] }); for (const n of [GB, HG, FO]) e.por(0, n, { zona: 'mao' });
  minhaManut(e, sim); igual(naZona(e, 0, 'cemiterio').sort(), [FO, GB, HG].sort(), 'descartou as 3');
  ok(!naZona(e, 0, 'mao').some((n: string) => [GB, HG, FO].includes(n)), 'nenhuma das antigas na mão');
  ok(mao(e) >= 3, 'comprou 3 (mais a do passo de compra): ' + mao(e));
});
prova(FC, 'controle: dizendo não, a mão fica', () => {
  const e = cena({ campo: [[0, FC]] }); for (const n of [GB, HG]) e.por(0, n, { zona: 'mao' });
  minhaManut(e, nao); igual(naZona(e, 0, 'cemiterio'), [], 'nada descartado'); ok(naZona(e, 0, 'mao').includes(GB) && naZona(e, 0, 'mao').includes(HG));
});

// ── Charming Scoundrel ({1}{R} Human Rogue 1/1, pressa) ──
const CS = 'Charming Scoundrel';
const terrCS = () => terrenos(2, 0, MT);
prova(CS, 'Haste: 1/1 com pressa', () => {
  const e = cena({ campo: [[0, CS]] }); const o = objN(e, 0, CS); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'pressa'));
});
prova(CS, 'modo 1 — Discard a card, then draw a card: descarto o Gigante e compro 1', () => {
  const e = cena({ campo: terrCS(), mao: [[0, CS], [0, HG]] });
  conjura(e, CS, e2(modo(0), (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG) : -1));
  ok(noCampo(e, 0).includes(CS)); igual(naZona(e, 0, 'cemiterio'), [HG], 'descartou'); igual(mao(e), 1, 'comprou uma');
});
prova(CS, 'modo 2 — Create a Treasure token', () => {
  const e = cena({ campo: terrCS(), mao: [[0, CS]] }); conjura(e, CS, modo(1)); ok(noCampo(e, 0).includes('Treasure'), 'Tesouro');
});
prova(CS, 'modo 3 — Wicked Role attached to target creature you control: o Urso fica 3/3; quando o Role vai ao cemitério, cada oponente perde 1', () => {
  const e = cena({ campo: [...terrCS(), [0, GB], [1, HG]], mao: [[0, CS]] }); conjura(e, CS, e2(modo(2), alvoN(e, GB, 0)));
  const u = objN(e, 0, GB); igual(pt(e, u), [3, 3], 'Urso +1/+1'); const r = objN(e, 0, 'Wicked Role'); ok(r && r.anexo && r.anexo.id === u.id, 'anexado ao Urso');
  const v1 = vida(e, 1); M.mover(e, u.id, 'cemiterio'); resolveTudo(e); M.avancar(e); resolveTudo(e);
  igual(vida(e, 1), v1 - 1, 'o oponente perdeu 1');
});

// ── Eidolon of Countless Battles ({1}{W}{W} 0/0, concessão {2}{W}{W}) ──
const EI = 'Eidolon of Countless Battles';
prova(EI, '+1/+1 for each creature you control and +1/+1 for each Aura you control: com o Urso e o Gigante dele = 2/2 (ele mesmo e o Urso)', () => {
  const e = cena({ campo: [[0, EI], [0, GB], [1, HG]] }); igual(pt(e, objN(e, 0, EI)), [2, 2]);
});
prova(EI, 'Bestow {2}{W}{W}: conjurada presa ao Urso, ele ganha +1/+1 por criatura (1) e por Aura (1): 4/4', () => {
  const e = cena({ campo: [...terrenos(4, 0, PL), [0, GB]], mao: [[0, EI]] });
  conjura(e, EI, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.concessao) : p.tipo === 'concessao' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  const ei = objN(e, 0, EI); ok(ei && ei.anexo, 'presa'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso 2/2 +1 (criatura) +1 (Aura)');
});

// ── Smile at Death ({3}{W}{W} encantamento) ──
const SD = 'Smile at Death';
prova(SD, 'At the beginning of your upkeep, return up to two target creature cards with power 2 or less … Put a +1/+1 counter on each: os dois Ursos voltam 3/3; o Gigante (poder 3) fica', () => {
  const e = cena({ campo: [[0, SD]] }); for (const n of [GB, GB, HG]) e.por(0, n, { zona: 'cemiterio' });
  minhaManut(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB && !(p.ja || []).includes(o.o)) : -1);
  const ursos = e.campo.map((id: any) => e.objs[id]).filter((o: any) => o.n === GB);
  igual(ursos.length, 2, 'dois Ursos voltaram'); for (const u of ursos) igual(pt(e, u), [3, 3], 'com +1/+1');
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'o Gigante fica');
});
prova(SD, 'controle: o Gigante (poder 3) não é alvo válido', () => {
  const e = cena({ campo: [[0, SD]] }); e.por(0, HG, { zona: 'cemiterio' }); minhaManut(e);
  ok(!noCampo(e, 0).includes(HG)); ok(naZona(e, 0, 'cemiterio').includes(HG));
});

// ── Wirewood Symbiote ({G} Insect 1/1) ──
const WS = 'Wirewood Symbiote', LE = 'Llanowar Elves';
prova(WS, 'Return an Elf you control to its owner\'s hand: Untap target creature: devolvo o Llanowar e desviro o Urso virado', () => {
  const e = cena({ campo: [[0, WS], [0, LE], [0, GB]] }); objN(e, 0, GB).virada = true; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === WS);
  resolveTudo(e, e2(alvoN(e, GB, 0), (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === LE) || (o.o !== undefined && e.objs[o.o]?.n === LE))));
  ok(naZona(e, 0, 'mao').includes(LE), 'Elfo voltou'); ok(!objN(e, 0, GB).virada, 'Urso desvirado');
});
prova(WS, 'Activate only once each turn; sem Elfo não ativa', () => {
  const e = cena({ campo: [[0, WS], [0, LE], [0, LE], [0, GB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === WS); resolveTudo(e, alvoN(e, GB, 0));
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WS), 'não ativa de novo no turno');
  const s = cena({ campo: [[0, WS], [0, GB]] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === WS), 'sem Elfo');
});
