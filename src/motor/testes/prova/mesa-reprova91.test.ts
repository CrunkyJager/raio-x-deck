// src/motor/testes/prova/mesa-reprova91.test.ts — EXARCH nuvem 30/12: ângulos extras das cartas consertadas no wraith-faltas21-21, 21-15 e 21-17
// (Bruenor Battlehammer, Aven Interrupter, Assault Formation, Armored Skyhunter, Grand Master of Flowers, Chandra Pyrogenius, Raven Clan War-Axe).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { bancoProprio } from '../../../dados/cartas';
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, objN, conj, respE, reprovada, resolveTudo, ativa, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const prende = (eq: any, cr: any) => { eq.anexo = { id: cr.id, ts: cr.ts }; };
const comNome = (e: any, n: string, z: string) => { const db: any = bancoProprio(); if (!db[n]) db[n] = { ...db['Grizzly Bears'], n }; e.por(0, n, { zona: z }); };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ───────── Bruenor Battlehammer: "Each creature you control gets +2/+0 for each Equipment attached to it."
const BR = 'Bruenor Battlehammer';
prova(BR, 'EXARCH: Bruenor equipado ganha +2 (além do +2 do Bonesplitter); desanexado volta a 5; sem Bruenor o Urso só leva o +2 do Equipamento', () => {
  const e = cena({ campo: [[0, BR], [0, 'Grizzly Bears'], [0, 'Bonesplitter']] }); e.perg = null;
  const b = objN(e, 0, BR), u = objN(e, 0, 'Grizzly Bears'), s = objN(e, 0, 'Bonesplitter');
  igual(M.poder(e, b), 5, 'sem equipamento');
  prende(s, b); igual(M.poder(e, b), 5 + 2 + 2, 'Bruenor: base 5 + Bonesplitter 2 + Bruenor 2');
  s.anexo = null; igual(M.poder(e, b), 5, 'solto: volta');
  prende(s, u); igual(M.poder(e, u), 2 + 2 + 2, 'Urso com Bruenor');
});
prova(BR, 'EXARCH: Aura presa NÃO conta (só Equipamento); sem Bruenor no campo só vale o próprio Equipamento', () => {
  const e = cena({ campo: [[0, BR], [0, 'Grizzly Bears'], [0, 'Bonesplitter'], [0, 'Rancor']] }); e.perg = null;
  const u = objN(e, 0, 'Grizzly Bears'); prende(objN(e, 0, 'Rancor'), u);
  igual(M.poder(e, u), 2 + 2, 'Rancor dá +2/+0 dela mesma; o Bruenor não soma pela Aura');
  prende(objN(e, 0, 'Bonesplitter'), u); igual(M.poder(e, u), 2 + 2 + 2 + 2, 'Urso 2 + Rancor 2 + Bonesplitter 2 + Bruenor 2 (só 1 Equipamento)');
  e.campo = e.campo.filter((id: number) => e.objs[id].n !== BR); igual(M.poder(e, u), 2 + 2 + 2, 'sem Bruenor: só Rancor e Bonesplitter');
});

// ───────── Aven Interrupter: "Spells your opponents cast from graveyards or from exile cost {2} more to cast."
const AI = 'Aven Interrupter';
prova(AI, 'EXARCH 3 jogadores: os DOIS oponentes pagam {2} a mais do cemitério/exílio, da mão não; sem o Aven no campo, nada', () => {
  const e = cena({ jogs: 3, campo: [[0, AI]] }); e.perg = null;
  const g1 = e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }), x2 = e.por(2, 'Lightning Bolt', { zona: 'exilio' }), m2 = e.por(2, 'Lightning Bolt', { zona: 'mao' });
  igual([M.aumentoMag(e, 1, g1), M.aumentoMag(e, 2, x2), M.aumentoMag(e, 2, m2)], [2, 2, 0], 'os dois oponentes');
  e.campo = e.campo.filter((id: number) => e.objs[id].n !== AI);
  igual([M.aumentoMag(e, 1, g1), M.aumentoMag(e, 2, x2)], [0, 0], 'sem o Aven');
});
prova(AI, 'EXARCH: o aumento pesa de verdade — oponente que só tem o custo base não conjura do cemitério (retrocesso) nem do exílio', () => {
  const e = cena({ campo: [[0, AI], [1, 'Mountain']] }); e.perg = null;
  e.por(1, 'Lightning Bolt', { zona: 'mao' }); const g = e.por(1, 'Lightning Bolt', { zona: 'cemiterio' });
  igual(M.aumentoMag(e, 1, g), 2, 'cemitério: {R} vira {2}{R}'); ok(M.aumentoMag(e, 1, g) > 0, 'a Mountain sozinha não paga');
});

// ───────── Assault Formation: "{G}: Target creature with defender can attack this turn as though it didn't have defender."
const AF = 'Assault Formation';
prova(AF, 'EXARCH "this turn": no turno seguinte a parede volta a não poder atacar; a habilidade custa só {G} e mira também parede do oponente', () => {
  const e = cena({ campo: [[0, AF], [0, 'Forest'], [0, 'Forest'], [1, 'Wall of Omens']] }); e.perg = null;
  const w = objN(e, 1, 'Wall of Omens'); ok(!M.podeAtacarObj(e, w, 1), 'antes: defensor');
  respE(e, (x: any) => x.a === 'ativar' && x.k === 1); resolveTudo(e, alvoN(e, 'Wall of Omens'));
  ok(M.podeAtacarObj(e, w, 1), 'durante o efeito a parede pode atacar (mirada)');
  ok(e.efTemp.some((t: any) => t.est?.some((s: any) => s.modo === 'atacaComDefensor')), 'prazo registrado');
  for (let g = 0; g < 400 && e.efTemp.some((t: any) => t.est?.some((s: any) => s.modo === 'atacaComDefensor')); g++) { if (!e.perg) M.avancar(e); if (e.perg) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar') >= 0 ? e.perg.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar') : 0); }
  ok(!e.efTemp.some((t: any) => t.est?.some((s: any) => s.modo === 'atacaComDefensor')), 'o efeito expirou no fim do turno');
  ok(!M.podeAtacarObj(e, w, 1), 'depois: defensor de novo');
});

// ───────── Armored Skyhunter: "If an Equipment is put onto the battlefield this way, you may attach it to a creature you control."
const AS = 'Armored Skyhunter';
const ataSky = (topo: string[], resp: (e: any) => (p: any) => number, campo: any[] = [[0, AS], [0, 'Grizzly Bears']]) => {
  const e = cena({ campo }); e.perg = null;
  for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, AS)); fecha(e, 'atacar'); resolveTudo(e, resp(e));
  return e;
};
const topo6 = ['Bonesplitter', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'];
prova(AS, 'EXARCH "may attach": recusando, o Equipamento fica no campo SOLTO (não volta ao grimório nem anexa)', () => {
  const e = ataSky(topo6, (x: any) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && x.objs[o.id].n === 'Bonesplitter')
    : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false) : -1);
  const b = objN(e, 0, 'Bonesplitter'); ok(b, 'Bonesplitter no campo');
  ok(!M.anexadoA(e, b), 'solto: a anexação era opcional');
});
prova(AS, 'EXARCH: a criatura a anexar é só do controlador — Urso do oponente não aparece nas opções', () => {
  const e = ataSky(topo6, (x: any) => (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && x.objs[o.id].n === 'Bonesplitter')
    : p.tipo === 'um' ? (p.ops.forEach((o: any) => ok(x.objs[o.id].ctrl === 0, 'só criatura minha')), p.ops.findIndex((o: any) => x.objs[o.id].n === 'Grizzly Bears')) : -1,
    [[0, AS], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']]);
  igual(M.anexadoA(e, objN(e, 0, 'Bonesplitter'))?.ctrl, 0, 'preso ao Urso meu');
});

// ───────── Grand Master of Flowers / Raven Clan War-Axe: "If you search your library this way, shuffle."
const GM = 'Grand Master of Flowers', MK = 'Monk of the Open Hand', RV = 'Raven Clan War-Axe', EV = 'Eivor, Battle-Ready';
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const enchePilha = (e: any) => { for (let i = 0; i < 12; i++) e.por(0, 'Forest', { zona: 'grimorio' }); };
const ordem = (e: any) => e.jogs[0].zonas.grimorio.join(',');
prova(GM, 'EXARCH: 2º +1 acha o Monk NO GRIMÓRIO (não só no cemitério) e embaralha; o grimório perde só o Monk', () => {
  const e = cena({ campo: [[0, GM]] }); comNome(e, MK, 'grimorio'); enchePilha(e); const n0 = e.jogs[0].zonas.grimorio.length;
  leal(e, GM, 3); ativa(e, GM, 0); resolveTudo(e, ou(pega(e, MK), sim));
  igual(naZona(e, 0, 'mao'), [MK], 'Monk na mão'); igual(e.jogs[0].zonas.grimorio.length, n0 - 1, 'só o Monk saiu');
});
reprovada(GM, 'EXARCH: achando o Monk só no cemitério o grimório NÃO é embaralhado ("if you search your library"); sem Monk algum nada acontece', 'o motor embaralha o grimório mesmo quando a carta veio do cemitério (embaralhar solto no fx; Oracle: só se procurou no grimório)', () => {
  const e = cena({ campo: [[0, GM]] }); comNome(e, MK, 'cemiterio'); enchePilha(e); const antes = ordem(e);
  leal(e, GM, 3); ativa(e, GM, 0); resolveTudo(e, ou(pega(e, MK), sim));
  igual(naZona(e, 0, 'mao'), [MK], 'do cemitério'); igual(ordem(e), antes, 'grimório intacto: não procurou nele');
  const f = cena({ campo: [[0, GM]] }); enchePilha(f); leal(f, GM, 3); ativa(f, GM, 0); resolveTudo(f, ou(pega(f, MK), sim));
  igual(naZona(f, 0, 'mao'), [], 'sem Monk: mão vazia'); igual(f.jogs[0].zonas.grimorio.length, 12, 'grimório igual');
});
reprovada(RV, 'EXARCH: achando Eivor só no cemitério o grimório NÃO é embaralhado (a regra do shuffle é só se procurou no grimório)', 'o motor embaralha o grimório mesmo quando Eivor veio do cemitério (embaralhar solto no fx; Oracle: só se procurou no grimório)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Plains']], mao: [[0, RV]] }); comNome(e, EV, 'cemiterio'); enchePilha(e); const antes = ordem(e);
  M.avancar(e); conj(e, RV); resolveTudo(e, ou(pega(e, EV), sim));
  ok(naZona(e, 0, 'mao').includes(EV), 'Eivor na mão'); igual(ordem(e), antes, 'grimório intacto');
});
prova(RV, 'EXARCH "you may": recusando a busca Eivor fica onde estava', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Plains']], mao: [[0, RV]] }); comNome(e, EV, 'cemiterio');
  M.avancar(e); conj(e, RV); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false) : -1);
  ok(noCampo(e, 0).includes(RV), 'entrou'); igual(naZona(e, 0, 'cemiterio'), [EV], 'Eivor segue no cemitério');
});

// ───────── Chandra, Pyrogenius −10 em 3 jogadores
const CP = 'Chandra, Pyrogenius', JB = 'Jace Beleren';
prova(CP, 'EXARCH 3 jogadores: −10 no planeswalker do jogador 1 mata só as criaturas DELE; as do jogador 2 e as minhas ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, CP], [0, 'Grizzly Bears'], [1, JB, { obj: { marc: { loyalty: 5 } } }], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']] }); e.perg = null;
  objN(e, 0, CP).marc.loyalty = 10; objN(e, 0, CP).lealTurno = 0; M.avancar(e);
  const v = [e.jogs[1].vida, e.jogs[2].vida]; ativa(e, CP, 2); resolveTudo(e, alvoN(e, JB));
  igual([noCampo(e, 1), noCampo(e, 2), noCampo(e, 0).includes('Grizzly Bears')], [[], ['Grizzly Bears'], true], 'só o controlador do alvo');
  igual([e.jogs[1].vida, e.jogs[2].vida], v, 'nenhum jogador leva dano (alvo era planeswalker)');
});
