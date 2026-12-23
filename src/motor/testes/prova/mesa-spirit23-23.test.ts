// src/motor/testes/prova/mesa-spirit23-23.test.ts — SPIRITSEER nuvem 23/12: cartas novas populares (EDHREC). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha } from './ajuda';
const MT = 'Mountain', SW = 'Swamp', FO = 'Forest', PL = 'Plains', LB = 'Lightning Bolt', GB = 'Grizzly Bears';
const conj = (e: any, n: string) => respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
const vida = (e: any, j: number) => e.jogs[j].vida;
const fichas = (e: any, j: number, n: string) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j && e.objs[id].n === n).length;
const alvoJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;

// ── Increasing Vengeance ──
const IV = 'Increasing Vengeance';
const vinganca = (doCemiterio: boolean) => {
  const e: any = cena({ campo: terrenos(doCemiterio ? 6 : 3, 0, MT), mao: [[0, LB], [0, IV]] });
  if (doCemiterio) { const id = e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === IV); M.mover(e, id, 'cemiterio'); }
  M.avancar(e); conj(e, LB);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) { const k = alvoJog(1)(e.perg); M.responder(e, Math.max(0, k), (x: any) => x.perg?.tipo === 'acao'); }
  ok(e.pilha.length === 1, 'Bolt na pilha'); conj(e, IV);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === LB) || o.jog === 1) : -1);
  return e;
};
prova(IV, 'Copy target instant or sorcery spell you control: Bolt + uma cópia = 6 de dano', () => {
  const e = vinganca(false); igual(vida(e, 1), 40 - 6); ok(naZona(e, 0, 'cemiterio').includes(IV));
});
prova(IV, 'If this spell was cast from a graveyard (flashback {3}{R}{R}), copy that spell twice: Bolt + duas cópias = 9; depois é exilada', () => {
  const e = vinganca(true); igual(vida(e, 1), 40 - 9); ok(naZona(e, 0, 'exilio').includes(IV), 'flashback exila');
});

// ── Treasure Map // Treasure Cove ──
const TM = 'Treasure Map', TC = 'Treasure Cove';
const ativaMapa = (e: any) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TM); resolveTudo(e); };
prova('Treasure Map // Treasure Cove', '{1},{T}: vidência 1 e marcador landmark; no 3º tira os marcadores, transforma e cria três Tesouros', () => {
  const e: any = cena({ campo: [[0, TM], ...terrenos(3, 0, MT)] }); const id = objN(e, 0, TM).id;
  ativaMapa(e); igual((e.objs[id].marc as any).landmark, 1, '1 marcador'); igual(fichas(e, 0, 'Treasure'), 0);
  for (let t = 0; t < 2; t++) { e.objs[id].virada = false; ativaMapa(e); }
  igual((e.objs[id].marc as any).landmark || 0, 0, 'tirou os marcadores'); igual(M.dadoDe(e, e.objs[id]).n, TC, 'virou Treasure Cove'); igual(fichas(e, 0, 'Treasure'), 3, 'três Tesouros');
});
prova('Treasure Map // Treasure Cove', 'Treasure Cove: {T}, sacrifique um Tesouro: compre uma carta', () => {
  const e: any = cena({ campo: [[0, TM], ...terrenos(3, 0, MT)] }); const id = objN(e, 0, TM).id;
  for (let t = 0; t < 3; t++) { e.objs[id].virada = false; ativaMapa(e); }
  igual(M.dadoDe(e, e.objs[id]).n, TC); e.objs[id].virada = false; M.avancar(e); const m0 = e.jogs[0].zonas.mao.length;
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && o.id === id); ok(ops.length >= 1, 'Cove tem habilidade não-mana: ' + JSON.stringify(e.perg.ops));
  respE(e, (o: any) => o.a === 'ativar' && o.id === id); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou'); igual(fichas(e, 0, 'Treasure'), 2, 'um Tesouro sacrificado');
});
// ── Redoubled Stormsinger ──
const RS = 'Redoubled Stormsinger';
prova(RS, 'Whenever this attacks: copia virada e atacando cada ficha de criatura que entrou no turno; as cópias são sacrificadas no próximo final', () => {
  const e: any = cena({ campo: [[0, RS]] }); M.avancar(e);
  const gob = M.criarFicha(e, 0, { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Goblin'] } as any).id;
  const velha = M.criarFicha(e, 0, { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Goblin'] } as any); velha.tEntrou = e.turno.n - 2;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RS)); fecha(e, 'atacar'); resolveTudo(e);
  const copias = e.campo.filter((id: number) => id !== gob && id !== velha.id && e.objs[id].ficha && e.objs[id].ctrl === 0);
  igual(copias.length, 1, 'uma cópia (só da que entrou neste turno)'); ok(e.objs[copias[0]].virada, 'virada');
  andaAte(e, 'limpeza'); igual(e.campo.filter((id: number) => id !== gob && id !== velha.id && e.objs[id].ficha).length, 0, 'sacrificada no final');
});
prova(RS, 'First strike', () => { const e: any = cena({ campo: [[0, RS]] }); ok(M.temKw(e, objN(e, 0, RS), 'primeiroAtaque')); });

// ── Power Conduit ──
const PC = 'Power Conduit';
prova(PC, '{T}, remova um marcador de uma permanente sua: ponha um +1/+1 na criatura alvo', () => {
  const e: any = cena({ campo: [[0, PC], [0, GB], [0, 'Mind Stone']] }); const ms = objN(e, 0, 'Mind Stone'); (ms.marc as any).charge = 1;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === PC);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  igual((ms.marc as any).charge || 0, 0, 'tirou o marcador'); igual((objN(e, 0, GB).marc as any)['+1/+1'], 1);
});
prova(PC, 'sem marcador em permanente sua não ativa', () => {
  const e: any = cena({ campo: [[0, PC], [0, GB]] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PC));
});

// ── Flameshadow Conjuring ──
const FC = 'Flameshadow Conjuring', RT = 'Reaver Titan';
prova(FC, 'criatura não-ficha entra: pagando {R}, ficha cópia com ímpeto, exilada no próximo final', () => {
  const e: any = cena({ campo: [[0, FC], [0, MT]], mao: [[0, GB], [0, 'Ornithopter']] }); e.jogs[0].reserva.G = 2; M.avancar(e); conj(e, GB);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  const fic = e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].n === GB);
  igual(fic.length, 1, 'cópia'); ok(M.temKw(e, e.objs[fic[0]], 'pressa'), 'ímpeto');
  andaAte(e, 'limpeza'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 1, 'cópia exilada, a original fica');
});

// ── Defend the Rider ──
const DR = 'Defend the Rider';
prova(DR, 'modo 1: permanente sua ganha resistência a magia e indestrutível até o fim do turno', () => {
  const e: any = cena({ campo: [[0, FO], [0, GB]], mao: [[0, DR]] }); M.avancar(e); conj(e, DR);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 0) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  const g = objN(e, 0, GB); ok(M.temKw(e, g, 'antimagia') && M.temKw(e, g, 'indestrutivel'));
});
prova(DR, 'modo 2: ficha 1/1 incolor Pilot', () => {
  const e: any = cena({ campo: [[0, FO]], mao: [[0, DR]] }); M.avancar(e); conj(e, DR);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 1) : -1);
  const p = e.campo.find((id: number) => e.objs[id].ficha); ok(p !== undefined, 'ficha'); ok(M.dadoDe(e, e.objs[p]).sub.includes('Pilot')); igual(M.dadoDe(e, e.objs[p]).cores, '');
});

// ── Reaver Titan ──
prova(RT, 'Gatling Blaster: ao atacar causa 5 a cada oponente (tripulado com poder 4)', () => {
  const e: any = cena({ jogs: 3, campo: [[0, RT], [0, 'Muldrotha, the Gravetide']] }); const t = objN(e, 0, RT); t.doente = false;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === RT); resolveTudo(e);
  ok(M.temTipo(e, t, 'Creature'), 'tripulado');
  ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); resolveTudo(e);
  igual(vida(e, 1), 25, 'oponente atacado: 5 do Gatling Blaster + 10 de combate'); igual(vida(e, 2), 35, 'oponente 2 levou 5'); igual(vida(e, 0), 40);
});
prova(RT, 'Void Shields: proteção contra valor de mana 3 ou menos (Lightning Bolt não mira o Titã; mira o Urso)', () => {
  const e: any = cena({ campo: [[0, MT], [1, RT], [1, GB]], mao: [[0, LB]] }); M.avancar(e); conj(e, LB);
  ok(e.perg && e.perg.tipo === 'alvo', 'pede alvo'); const ns = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n);
  ok(ns.includes(GB), 'Urso é alvo'); ok(!ns.includes(RT), 'Titã não é alvo: ' + ns);
});
// ── Heartless Hidetsugu ──
const HH = 'Heartless Hidetsugu';
prova(HH, '{T}: causa a cada jogador dano igual à metade da vida dele, arredondada para baixo', () => {
  const e: any = cena({ jogs: 3, campo: [[0, HH]] }); objN(e, 0, HH).doente = false; e.jogs[1].vida = 21; e.jogs[2].vida = 7;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === HH); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [20, 11, 4]);
});

// ── Master of Ceremonies ── (gatilho todo em falta: só o corpo)
const MC = 'Master of Ceremonies';
prova(MC, '{3}{W} Rhino Druid 3/4', () => {
  const e: any = cena({ campo: terrenos(4, 0, PL), mao: [[0, MC]] }); M.avancar(e); conj(e, MC); resolveTudo(e);
  const o = objN(e, 0, MC); ok(o, 'no campo'); igual(M.dadoDe(e, o).pt, [3, 4]); ok(M.dadoDe(e, o).sub.includes('Rhino'));
});

// ── Burnt Offering ──
const BO = 'Burnt Offering';
prova(BO, 'sacrifique uma criatura: adiciona X em {B}/{R}, X = valor de mana dela (Muldrotha: 6)', () => {
  const e: any = cena({ campo: [[0, SW], [0, 'Muldrotha, the Gravetide']], mao: [[0, BO], [0, 'Ornithopter']] }); M.avancar(e); conj(e, BO);
  resolveTudo(e, (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Muldrotha, the Gravetide') ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Muldrotha, the Gravetide') : -1);
  ok(naZona(e, 0, 'cemiterio').includes('Muldrotha, the Gravetide'), 'sacrificado'); const r = e.jogs[0].reserva; igual((r.B || 0) + (r.R || 0), 6);
});
void FO;
