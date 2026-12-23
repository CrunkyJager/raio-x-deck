// src/motor/testes/prova/mesa-wraith23-9.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate } from './ajuda';
import { limiteCopias } from '../../../analise/banco';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', OR = 'Ornithopter';
const A: any = [0, OR];

// ---------- família: palavra-chave com parâmetro no filtro (kw/semKw 'caminhadaTerreno:Island', pilha.ts temKw) ----------
// Stormtide Leviathan: "Creatures without flying or islandwalk can't attack."
const SL = 'Stormtide Leviathan', CF = 'Chatterfang, Squirrel General', LA = 'Lord of Atlantis';
prova(SL, 'criatura com forestwalk (Chatterfang) não ataca: só islandwalk isenta', () => {
  const e = cena({ campo: [[0, SL], [0, CF], [0, 'Cold-Eyed Selkie']], mao: [A] });
  ok(!M.podeAtacarObj(e, objN(e, 0, CF), 0), 'forestwalk não basta'); ok(M.podeAtacarObj(e, objN(e, 0, 'Cold-Eyed Selkie'), 0), 'islandwalk ataca');
});
prova(SL, 'controle: sem o Leviatã a Chatterfang ataca; com o Leviatã o próprio Leviatã ataca', () => {
  const s = cena({ campo: [[0, CF]], mao: [A] }); ok(M.podeAtacarObj(s, objN(s, 0, CF), 0), 'sem Leviatã');
  const e = cena({ campo: [[0, SL]], mao: [A] }); ok(M.podeAtacarObj(e, objN(e, 0, SL), 0), 'o Leviatã tem islandwalk');
});
prova('regra 702.14', "temKw com parâmetro: 'caminhadaTerreno:Island' só bate na de Ilha; sem parâmetro bate em qualquer uma", () => {
  const e = cena({ campo: [[0, CF], [0, LA]], mao: [A] }); const c = objN(e, 0, CF);
  ok(M.temKw(e, c, 'caminhadaTerreno'), 'tem caminhada'); ok(M.temKw(e, c, 'caminhadaTerreno:Forest'), 'de Floresta'); ok(!M.temKw(e, c, 'caminhadaTerreno:Island'), 'não de Ilha');
  ok(!M.temKw(e, c, 'voar:Island'), 'palavra sem parâmetro não'); ok(M.temKw(e, objN(e, 0, LA), 'caminhadaTerreno:Island') === false, 'o Senhor dá aos Tritões, não a si');
});

// ---------- família: o resto do cavar vai à zona dele ou, se quiser, a outra (cavar restoOu, fx/zonas.ts) ----------
// Gathering Stone: "...you may reveal it and put it into your hand. If you don't put the card into your hand, you may put it into your graveyard."
const GS = 'Gathering Stone';
const noTopo = (e: any, n: string, j = 0) => { const t = e.por(j, n, { zona: 'mao' }); M.mover(e, t.id, 'grimorio'); return t.id; };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const bear = (p: any) => p.tipo !== 'acao' && p.tipo !== 'talvez' ? p.ops.findIndex((o: any) => JSON.stringify(o).includes('"Bear"')) : -1;
const cemit = (sn: boolean) => (p: any) => p.tipo === 'talvez' && p.ctx?.para === 'cemiterio' ? p.ops.findIndex((o: any) => o.a === (sn ? 'sim' : 'nao')) : -1;
const pedra = (topo: string, sn: boolean) => { const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, GS]] }); const t = noTopo(e, topo); conjura(e, GS, (p: any) => { const k = bear(p); return k >= 0 ? k : cemit(sn)(p); }); return { e, t }; };
prova(GS, 'carta do topo que não é do tipo escolhido: pode ir ao cemitério', () => {
  const { e, t } = pedra('Lightning Bolt', true); igual(e.objs[t].zona, 'cemiterio', 'Bolt no cemitério');
});
prova(GS, 'controle: se não quiser, fica no topo; a que foi para a mão não pergunta', () => {
  const a = pedra('Lightning Bolt', false); igual(a.e.objs[a.t].zona, 'grimorio', 'Bolt no grimório'); const g = a.e.jogs[0].zonas.grimorio; igual(g[g.length - 1], a.t, 'no topo');
  const b = pedra(GB, true); igual(b.e.objs[b.t].zona, 'mao', 'o Urso foi para a mão');
});
prova('regra 701.20', 'cavar restoOu: só com resto e zona válida', () => {
  const s = { op: 'cavar', olha: 1, pega: 1, para: 'mao', resto: 'grimorio', restoOu: 'cemiterio' } as any;
  ok(M.fxSuportado([s]), 'aceita'); ok(!M.fxSuportado([{ ...s, resto: undefined }]), 'sem resto não'); ok(!M.fxSuportado([{ ...s, restoOu: 'lua' }]), 'zona inválida não');
});

// ---------- família: limite de cópias da carta no formato (campo `copias` do banco; análise limiteCopias) ----------
// Nazgûl: "A deck can have up to nine cards named Nazgûl." (antes: regex no Oracle, e o "up to nine" virava sem limite)
const NZ = 'Nazgûl';
prova(NZ, 'o deck pode ter até nove Nazgûl: o limite vem do banco (copias 9)', () => {
  igual(limiteCopias({ name: NZ, t: 'Creature — Wraith Knight', o: '' } as any), 9, 'nove'); igual(M.carta(NZ).copias, 9, 'no banco');
});
prova(NZ, 'controle: carta comum do banco só 1; básico sem limite; fora do banco o Oracle de reserva', () => {
  igual(limiteCopias({ name: GB, t: 'Creature — Bear', o: '' } as any), 1, 'Urso 1'); igual(limiteCopias({ name: 'Forest', t: 'Basic Land — Forest', o: '' } as any), Infinity, 'básico');
  igual(limiteCopias({ name: 'Carta Inventada', t: 'Creature', o: 'A deck can have up to seven cards named Carta Inventada.' } as any), 7, 'reserva: sete');
  igual(limiteCopias({ name: 'Carta Inventada', t: 'Creature', o: 'A deck can have any number of cards named Carta Inventada.' } as any), Infinity, 'reserva: qualquer');
});

// ---------- família: palavra-chave sem prazo na mágica passa para a permanente (modificar aoEntrar, fx/permanentes.ts + pilha.ts) ----------
// Hall of the Bandit Lord: "{T}, Pay 3 life: Add {C}. If that mana is spent on a creature spell, it gains haste." (sem prazo)
const HB = 'Hall of the Bandit Lord';
prova(HB, 'a criatura conjurada com a mana do Hall tem ímpeto também no turno seguinte', () => {
  const e = cena({ campo: [[0, HB], [0, 'Forest']], mao: [[0, GB]] }); conjura(e, GB); const o = objN(e, 0, GB);
  ok(M.temKw(e, o, 'pressa'), 'ímpeto agora'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(M.temKw(e, o, 'pressa'), 'ímpeto depois do fim do turno');
});
prova(HB, 'controle: com Florestas não há ímpeto; mudando de zona o ímpeto some (400.7)', () => {
  const c = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, GB]] }); conjura(c, GB); ok(!M.temKw(c, objN(c, 0, GB), 'pressa'), 'sem Hall');
  const e = cena({ campo: [[0, HB], [0, 'Forest']], mao: [[0, GB]] }); conjura(e, GB); const o = objN(e, 0, GB); M.mover(e, o.id, 'mao'); M.mover(e, o.id, 'campo');
  ok(!M.temKw(e, objN(e, 0, GB), 'pressa'), 'voltou ao campo sem ímpeto');
});
prova('regra 400.7', 'modificar aoEntrar: só em doEvento, com kw e sem prazo', () => {
  const s = { op: 'modificar', em: 'doEvento', kw: [{ k: 'pressa' }], aoEntrar: true } as any;
  ok(M.fxSuportado([s]), 'aceita'); ok(!M.fxSuportado([{ ...s, em: 'este' }]), 'em este não'); ok(!M.fxSuportado([{ ...s, dura: 'fimDoTurno' }]), 'com prazo não'); ok(!M.fxSuportado([{ ...s, kw: [] }]), 'sem kw não');
});

// ---------- família: custo escrito como efeito (custo moer, peça que já existia: Millikin) ----------
// The Warring Triad: "{T}, Mill a card: Target player adds one mana of any color. Activate only as an instant."
const WT = 'The Warring Triad';
prova(WT, 'moer é custo: a carta já está no cemitério antes de a habilidade resolver', () => {
  const e = cena({ campo: [[0, WT]], mao: [A] }); M.avancar(e); const c0 = naZona(e, 0, 'cemiterio').length;
  ativa(e, WT); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  ok(e.pilha.length > 0, 'habilidade na pilha'); igual(naZona(e, 0, 'cemiterio').length, c0 + 1, 'moeu ao ativar');
  resolveTudo(e); ok(objN(e, 0, WT).virada, 'virou');
});
prova(WT, 'controle: com o grimório vazio não dá para pagar o custo', () => {
  const e = cena({ campo: [[0, WT]], mao: [A], grimorio: 0 }); e.jogs[0].zonas.grimorio.length = 0; M.avancar(e);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WT), 'não oferece');
});

// ---------- família: substituição de compra por cavar (subst compra emVez, peça que já existia: Notion Thief, Laboratory Maniac) ----------
// Underrealm Lich: "If you would draw a card, instead look at the top three cards of your library, then put one into your hand and the rest into your graveyard."
const UL = 'Underrealm Lich';
prova(UL, 'em vez de comprar: olha 3, uma na mão e duas no cemitério', () => {
  const e = cena({ campo: [[0, UL]], mao: [A] }); const m0 = naZona(e, 0, 'mao').length, c0 = naZona(e, 0, 'cemiterio').length, g0 = e.jogs[0].zonas.grimorio.length;
  M.executar(e, { op: 'comprar', quem: 'voce', qtd: 1 } as any, { voce: 0, este: objN(e, 0, UL).id, alvos: [], ilegal: {} } as any, (_j: any, _t: any, ops: any[]) => ops[0]);
  resolveTudo(e); igual(naZona(e, 0, 'mao').length, m0 + 1, 'uma na mão'); igual(naZona(e, 0, 'cemiterio').length, c0 + 2, 'duas no cemitério'); igual(e.jogs[0].zonas.grimorio.length, g0 - 3, 'três saíram');
});
prova(UL, 'controle: sem o Lich, comprar é comprar uma', () => {
  const e = cena({ campo: [[0, GB]], mao: [A] }); const c0 = naZona(e, 0, 'cemiterio').length, g0 = e.jogs[0].zonas.grimorio.length;
  M.executar(e, { op: 'comprar', quem: 'voce', qtd: 1 } as any, { voce: 0, este: objN(e, 0, GB).id, alvos: [], ilegal: {} } as any, (_j: any, _t: any, ops: any[]) => ops[0]);
  igual(naZona(e, 0, 'cemiterio').length, c0, 'nada no cemitério'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'uma saiu');
});
