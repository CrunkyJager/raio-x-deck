// src/motor/testes/prova/mesa-lider2112.test.ts — consertos do líder em 21/12. Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, terrenos, resolveTudo, conj, andaAte } from './ajuda';
const BELT = 'Belt of Giant Strength', URSO = 'Grizzly Bears', DM = 'Colossal Dreadmaw';
const opsEquipar = (e: any) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === BELT) : []; };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// Belt of Giant Strength: "Equip {10}. This ability costs {X} less to activate where X is the power of the creature it targets."
prova(BELT, 'equipar {10} com {X} a menos: o Dreadmaw (poder 6) equipa com 4 terrenos', () => {
  const e = cena({ campo: [[0, BELT], [0, DM], ...terrenos(4, 0, 'Forest')] });
  const ops = opsEquipar(e); ok(ops.length > 0, 'equipar oferecido');
  M.responder(e, e.perg.ops.indexOf(ops[0])); resolveTudo(e, alvoN(e, DM));
  igual(objN(e, 0, BELT).anexo?.id, objN(e, 0, DM).id, 'equipou o Dreadmaw'); igual([M.poder(e, objN(e, 0, DM)), M.resistencia(e, objN(e, 0, DM))], [10, 10], 'base 10/10');
  ok(e.campo.filter((id: number) => e.objs[id].n === 'Forest' && e.objs[id].virada).length === 4, 'pagou os 4 ({10} − 6)');
});
prova(BELT, 'o desconto é o poder da ALVO: com 4 terrenos o Urso (poder 2) não dá para equipar', () => {
  const e = cena({ campo: [[0, BELT], [0, URSO], ...terrenos(4, 0, 'Forest')] }); igual(opsEquipar(e).length, 0, 'precisaria de {8}');
  const f = cena({ campo: [[0, BELT], [0, URSO], ...terrenos(8, 0, 'Forest')] }); ok(opsEquipar(f).length > 0, 'com 8 terrenos dá');
});

// Lapis Orb of Dragonkind: "{T}: Add {U}. When you spend this mana to cast a Dragon creature spell, scry 2."
const LO = 'Lapis Orb of Dragonkind', KO = 'Kokusho, the Evening Star', GB = 'Grizzly Bears';
const jogaContando = (e: any, n: string) => { let v = 0; e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, (p: any) => { if (p.tipo === 'videncia') { v++; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; }); return v; };
const virado = (e: any, n: string) => objN(e, 0, n).virada === true;
prova(LO, 'a mana gasta numa criatura Dragão dá vidência 2 (Kokusho)', () => {
  const e = cena({ campo: [[0, LO], ...terrenos(5, 0, 'Swamp')], mao: [[0, KO]] }); const n0 = e.jogs[0].zonas.grimorio.length;
  igual(jogaContando(e, KO), 2, 'olhou 2 cartas'); ok(objN(e, 0, KO), 'Kokusho entrou'); ok(virado(e, LO), 'o Orbe pagou'); igual(e.jogs[0].zonas.grimorio.length, n0, 'vidência não compra');
});
prova(LO, 'mana gasta em criatura que NÃO é Dragão não dá vidência', () => {
  const e = cena({ campo: [[0, LO], [0, 'Forest']], mao: [[0, GB]] }); igual(jogaContando(e, GB), 0); ok(virado(e, LO), 'o Orbe pagou');
});

// Inspirit, Flagship Vessel 1+: "At the beginning of combat on your turn, put your choice of a +1/+1 counter or two charge counters on up to one other target artifact."
const IN = 'Inspirit, Flagship Vessel', SR = 'Sol Ring';
const escolhe = (e: any, modo: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === modo) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SR) : -1;
const combate = (e: any, modo: number) => { e.perg = null; andaAte(e, 'inicioCombate', escolhe(e, modo)); M.avancar(e); resolveTudo(e, escolhe(e, modo)); };
prova(IN, '1+: no começo do combate escolhe dois marcadores de carga no outro artefato', () => {
  const e = cena({ campo: [[0, IN], [0, SR]] }); objN(e, 0, IN).marc.charge = 1; combate(e, 1);
  igual([(objN(e, 0, SR).marc as any).charge || 0, (objN(e, 0, SR).marc as any)['+1/+1'] || 0], [2, 0]);
});
prova(IN, '1+: ou escolhe um marcador +1/+1', () => {
  const e = cena({ campo: [[0, IN], [0, SR]] }); objN(e, 0, IN).marc.charge = 1; combate(e, 0);
  igual([(objN(e, 0, SR).marc as any).charge || 0, (objN(e, 0, SR).marc as any)['+1/+1'] || 0], [0, 1]);
});
prova(IN, 'sem marcador de carga (abaixo de 1) não dispara', () => {
  const e = cena({ campo: [[0, IN], [0, SR]] }); combate(e, 1); igual((objN(e, 0, SR).marc as any)?.charge || 0, 0);
});

// Zenith Chronicler: "Whenever a player casts their first multicolored spell each turn, each other player draws a card."
const ZC = 'Zenith Chronicler', LH = 'Boros Charm';
const maos = (e: any) => [0, 1, 2].map(j => e.jogs[j].zonas.mao.length);
prova(ZC, 'um oponente conjura multicolorida: você E o outro oponente compram; quem conjurou não', () => {
  const e = cena({ jogs: 3, campo: [[1, ZC], [0, 'Mountain'], [0, 'Plains']], mao: [[0, LH]] }); const m0 = maos(e);
  (e as any).perg = null; M.avancar(e); conj(e, LH); resolveTudo(e);
  igual(maos(e).map((n, j) => n - m0[j]), [-1, 1, 1], 'o Charm saiu da mão do 0; 1 e 2 compraram');
});
prova(ZC, 'você conjura multicolorida: cada oponente compra, você não', () => {
  const e = cena({ jogs: 3, campo: [[0, ZC], [0, 'Mountain'], [0, 'Plains']], mao: [[0, LH]] }); const m0 = maos(e);
  (e as any).perg = null; M.avancar(e); conj(e, LH); resolveTudo(e);
  igual(maos(e).map((n, j) => n - m0[j]), [-1, 1, 1]);
});
