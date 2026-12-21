// src/motor/testes/prova/mesa-wraith21-21.test.ts — WRAITHSEER nuvem 21/12 (rodada 21): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, respE, resolveTudo, ate, atacaCom, fecha, terrenos, conj, podeConjurar } from './ajuda';
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const ctx0 = { voce: 0, alvos: [], ilegal: {}, lki: {} };
const cena = (cfg?: any): any => cenaBase(cfg);
const prende = (eq: any, cr: any) => { eq.anexo = { id: cr.id, ts: cr.ts }; };

// ── família "bloqueio restrito pela palavra-chave do atacante" (naoPodeBloquear por semKw: peça que já existia) ──
const BB = 'Brazen Borrower';
prova(BB, 'só pode bloquear criatura com voar: bloqueia Storm Crow, não bloqueia Grizzly Bears', () => {
  const e = cena({ campo: [[0, BB], [1, 'Storm Crow'], [1, 'Grizzly Bears']] }); e.perg = null;
  const b = objN(e, 0, BB);
  igual([M.bloqueiaEste(e, b, objN(e, 1, 'Storm Crow')), M.bloqueiaEste(e, b, objN(e, 1, 'Grizzly Bears'))], [true, false], 'só a voadora');
});
prova('regra: naoPodeBloquear por semKw', '"can block only creatures with flying" = não bloqueia quem não tem voar; outra criatura sem a estática bloqueia', () => {
  const e = cena({ campo: [[0, 'Storm Crow'], [1, 'Grizzly Bears']] }); e.perg = null;
  ok(M.bloqueiaEste(e, objN(e, 0, 'Storm Crow'), objN(e, 1, 'Grizzly Bears')), 'controle: sem a restrição bloqueia');
});

// ── família "conta por objeto afetado: anexos presos a ele" (conta de cada, o anexos, f) ──
const BR = 'Bruenor Battlehammer';
prova(BR, 'cada criatura sua ganha +2/+0 por Equipamento preso a ela (Bruenor também); sem equipamento nada', () => {
  const e = cena({ campo: [[0, BR], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Bonesplitter'], [0, 'Lightning Greaves'], [1, 'Storm Crow'], [1, 'Swiftfoot Boots']] }); e.perg = null;
  const u = objN(e, 0, 'Grizzly Bears'), l = objN(e, 0, 'Llanowar Elves'), c = objN(e, 1, 'Storm Crow');
  prende(objN(e, 0, 'Bonesplitter'), u); prende(objN(e, 0, 'Lightning Greaves'), u); prende(objN(e, 1, 'Swiftfoot Boots'), c);
  igual([M.poder(e, u), M.resistencia(e, u), M.poder(e, l), M.poder(e, c)], [2 + 2 + 4, 2, 1, 1], 'Urso: 2 base + 2 Bonesplitter + 2×2; Crow do oponente não');
});
prova('regra: conta cada anexos', 'só estática; conta os presos ao objeto afetado que batem no filtro', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Bonesplitter']] }); e.perg = null; const u = objN(e, 0, 'Grizzly Bears');
  prende(objN(e, 0, 'Bonesplitter'), u);
  const ctx = { voce: 0, cadaObj: { id: u.id, ts: u.ts } };
  igual([M.contar(e, { de: 'cada', o: 'anexos', f: { sub: ['Equipment'] } }, ctx), M.contar(e, { de: 'cada', o: 'anexos', f: { sub: ['Aura'] } }, ctx)], [1, 0], 'filtro');
});

// ── família "aumento de custo pela zona de onde a mágica sai" (aumentaCusto deZonas) ──
const AI = 'Aven Interrupter';
prova(AI, 'mágica do oponente conjurada do cemitério ou do exílio custa {2} a mais; da mão não; as suas não', () => {
  const e = cena({ campo: [[0, AI]] }); e.perg = null;
  const g = e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }), x = e.por(1, 'Lightning Bolt', { zona: 'exilio' });
  const m = e.por(1, 'Lightning Bolt', { zona: 'mao' }), meu = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  igual([M.aumentoMag(e, 1, g), M.aumentoMag(e, 1, x), M.aumentoMag(e, 1, m), M.aumentoMag(e, 0, meu)], [2, 2, 0, 0], 'só cemitério/exílio do oponente');
});
prova('regra: aumentaCusto deZonas', 'zona fora da lista é recusada; sem deZonas vale de qualquer zona (controle)', () => {
  ok(!M.estAumentaMagOk({ modo: 'aumentaCusto', afeta: { zona: 'pilha' }, qtd: 1, deZonas: ['pilha'] }), 'zona estranha');
  ok(!M.estAumentaMagOk({ modo: 'aumentaCusto', afeta: { zona: 'pilha' }, qtd: 1, deZonas: [] }), 'vazia');
  const e = cena({ campo: [[0, 'Thalia, Guardian of Thraben']] }); e.perg = null;
  igual(M.aumentoMag(e, 1, e.por(1, 'Lightning Bolt', { zona: 'cemiterio' })), 1, 'Thalia: qualquer zona');
});

// ── família "atacar como se não tivesse defensor" (est atacaComDefensor: estática 'este' ou efeitoTemporario) ──
const AF = 'Assault Formation';
prova(AF, '{G}: criatura alvo com defensor pode atacar neste turno; a outra parede não', () => {
  const e = cena({ campo: [[0, AF], [0, 'Forest'], [0, 'Wall of Blossoms'], [0, 'Wall of Omens']] }); e.perg = null;
  const w = objN(e, 0, 'Wall of Blossoms'), o = objN(e, 0, 'Wall of Omens');
  ok(!M.podeAtacarObj(e, w, 0), 'antes: defensor não ataca');
  respE(e, (x: any) => x.a === 'ativar' && x.k === 1); resolveTudo(e, alvoN(e, 'Wall of Blossoms'));
  igual([M.podeAtacarObj(e, w, 0), M.podeAtacarObj(e, o, 0)], [true, false], 'só a alvo');
  ok(e.efTemp.some((t: any) => t.est?.some((s: any) => s.modo === 'atacaComDefensor')), 'prazo: fim do turno');
});
prova('regra: atacaComDefensor', 'não tira o defensor (continua com a palavra-chave); estática este também vale; criatura sem defensor: nada muda', () => {
  const e = cena({ campo: [[0, 'Wall of Blossoms'], [0, 'Grizzly Bears']] }); e.perg = null;
  const w = objN(e, 0, 'Wall of Blossoms'), u = objN(e, 0, 'Grizzly Bears');
  ok(M.fxSuportado([{ op: 'efeitoTemporario', quem: 'voce', em: { alvo: 0 }, dura: 'fimDoTurno', est: [{ modo: 'atacaComDefensor' }] }]), 'aceito');
  M.executar(e, { op: 'efeitoTemporario', quem: 'voce', em: { alvo: 0 }, dura: 'fimDoTurno', est: [{ modo: 'atacaComDefensor' }] }, { ...ctx0, alvos: [[{ o: w.id, ts: w.ts }]] }, () => ({ a: 'nao' }));
  igual([M.podeAtacarObj(e, w, 0), M.temKw(e, w, 'defensor'), M.podeAtacarObj(e, u, 0)], [true, true, true], 'ataca e segue com defensor');
});

// ── família "anexar o que o efeito anterior pôs no campo a uma criatura escolhida ao resolver" (anexar em anterior, f, a {um}) ──
const AS = 'Armored Skyhunter';
const ataSky = (topo: string[], resp: (e: any) => (p: any) => number) => {
  const e = cena({ campo: [[0, AS], [0, 'Grizzly Bears']] }); e.perg = null;
  for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, AS)); fecha(e, 'atacar'); resolveTudo(e, resp(e));
  return e;
};
const pegaE = (e: any, n: string) => (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n)
  : p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === 'Grizzly Bears') : -1;
prova(AS, 'ao atacar: o Equipamento posto no campo pode ser anexado a uma criatura sua (o Urso)', () => {
  const e = ataSky(['Bonesplitter', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], (x: any) => pegaE(x, 'Bonesplitter'));
  const b = objN(e, 0, 'Bonesplitter'); ok(b, 'Bonesplitter no campo');
  igual(M.anexadoA(e, b)?.n, 'Grizzly Bears', 'preso ao Urso');
});
prova('regra: anexar em anterior com f e a {um}', 'só o que bate em f é anexado; sem nada que bata, não pergunta a hospedeira', () => {
  ok(M.fxSuportado([{ op: 'anexar', em: 'anterior', f: { sub: ['Equipment'] }, a: { um: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } } }]), 'aceito');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Sol Ring'], [0, 'Bonesplitter']] }); e.perg = null;
  const s = objN(e, 0, 'Sol Ring'), b = objN(e, 0, 'Bonesplitter');
  const f = { op: 'anexar', em: 'anterior', f: { sub: ['Equipment'] }, a: { um: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } } };
  M.executar(e, f, { ...ctx0, criadas: [], movidos: [{ id: s.id, ts: s.ts }] }, () => { throw new Error('não devia perguntar'); });
  ok(!s.anexo && !b.anexo, 'Sol Ring não é Equipamento: nada');
  M.executar(e, f, { ...ctx0, criadas: [], movidos: [{ id: b.id, ts: b.ts }] }, () => ({ a: 'nao' }));
  igual(M.anexadoA(e, b)?.n, 'Grizzly Bears', 'Bonesplitter anexado (uma criatura só: sem pergunta)');
});

// ── família "contagem do turno: dano fora de combate nos oponentes" (J.danoT.nc + conta de turno danoForaCombateOponentes) ──
const CI = "Chandra's Incinerator";
prova(CI, 'custa {X} a menos, X = dano fora de combate causado aos oponentes no turno: Bolt no oponente (3) → conjura com 3 terrenos', () => {
  const e = cena({ campo: terrenos(4, 0), mao: [[0, 'Lightning Bolt'], [0, CI]] }); e.perg = null;
  ok(!podeConjurar(e, CI), 'antes: 6 de custo, 4 terrenos');
  conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 37, 'Bolt no oponente');
  ok(podeConjurar(e, CI), 'depois: {2}{R} com os 3 terrenos que sobraram');
});
prova('regra: conta turno danoForaCombateOponentes', 'soma só o dano fora de combate nos oponentes do turno; combate e dano em você não contam; turno seguinte zera', () => {
  const e = cena({}); e.perg = null; const c = { de: 'turno', o: 'danoForaCombateOponentes' };
  M.evento(e, { ev: 'dano', jog: 1, q: 2, combate: false }); M.evento(e, { ev: 'dano', jog: 1, q: 5, combate: true }); M.evento(e, { ev: 'dano', jog: 0, q: 4, combate: false });
  igual([M.contar(e, c, { voce: 0 }), M.contar(e, c, { voce: 1 })], [2, 4], 'só fora de combate, só oponentes');
  e.turno.n++; igual(M.contar(e, c, { voce: 0 }), 0, 'outro turno');
});
