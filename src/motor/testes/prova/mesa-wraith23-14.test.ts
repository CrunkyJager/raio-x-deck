// src/motor/testes/prova/mesa-wraith23-14.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, respE, resolveTudo, objN, andaAte, ate, fecha, atacaCom, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const ou = (...fs: any[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const GB = 'Grizzly Bears', LB = 'Lightning Bolt';

// ---------- família: proteção "do tipo de carta escolhido" (modificar kw de 'escolhido' lê o tipoCarta, fx/permanentes.ts) ----------
// Pippin, Guard of the Citadel: "{T}: Another target creature you control gains protection from the card type of your choice until end of turn."
const PG = 'Pippin, Guard of the Citadel';
const tipo = (t: string) => (p: any) => p.ops.findIndex((o: any) => o.a === 'tipoCarta' && o.v === t);
const pippin = (t: string) => { const e = cena({ campo: [[0, PG], [0, GB]] }); ativar(e, PG, 0, ou(miraObj(e, GB, 0), tipo(t))); return e; };
prova(PG, 'escolhendo Instant: o Urso tem proteção de mágicas instantâneas (o Lightning Bolt não o protege contra criatura)', () => {
  const e = pippin('Instant'); const u = objN(e, 0, GB);
  ok(M.protegeDe(e, u, M.carta(LB)), 'protegido do Bolt'); ok(!M.protegeDe(e, u, M.carta(GB)), 'não de criatura');
});
prova(PG, 'escolhendo Creature: proteção de criaturas; até o fim do turno', () => {
  const e = pippin('Creature'); const u = objN(e, 0, GB);
  ok(M.protegeDe(e, u, M.carta(GB)), 'protegido de criatura'); ok(!M.protegeDe(e, u, M.carta(LB)), 'não do Bolt');
  andaAte(e, 'limpeza'); M.avancar(e); ok(!M.protegeDe(e, objN(e, 0, GB), M.carta(GB)), 'acabou no fim do turno');
});
prova('regra 702.16a', "modificar kw protecao de 'escolhido': cor escolhida continua valendo (controle)", () => {
  const e = cena({ campo: [[0, GB]] }); const u = objN(e, 0, GB);
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'protecao', de: 'escolhido' }], dura: 'fimDoTurno' }, { voce: 0, este: u.id, lki: {}, escolha: { cor: 'R' } }, () => 0);
  ok(M.protegeDe(e, u, M.carta(LB)), 'proteção de vermelho'); ok(!M.protegeDe(e, u, M.carta(GB)), 'não do Urso verde');
});

// ---------- família: "creature attacking you" = atacando você, o jogador (filtro atacando 'voce', estado/filtros.ts) ----------
// Lulu, Stern Guardian: "Whenever an opponent attacks you, put a stun counter on target creature attacking you."
const LU = 'Lulu, Stern Guardian';
prova(LU, 'só a criatura que ataca você é alvo: a que ataca o outro jogador não', () => {
  const e = cena({ jogs: 3, campo: [[0, LU], [1, GB], [1, 'Ornithopter']] }); e.turno.ativo = 1; ate(e, 'atacar');
  atacaCom(e, objN(e, 1, GB), { jog: 0 }); atacaCom(e, objN(e, 1, 'Ornithopter'), { jog: 2 }); fecha(e, 'atacar');
  const f = M.carta(LU).gat[0].alvos[0].f, bate = (n: string) => M.bate(e, objN(e, 1, n), { ...f, ctrl: undefined }, { voce: 0 });
  ok(bate(GB), 'o Urso ataca você'); ok(!bate('Ornithopter'), 'o Ornitóptero ataca o outro jogador');
});
prova(LU, 'controle: o atacante em você recebe o stun', () => {
  const e = cena({ campo: [[0, LU], [1, GB]] }); e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, GB), { jog: 0 }); fecha(e, 'atacar');
  andaAte(e, 'bloqueadores', miraObj(e, GB, 1)); igual((objN(e, 1, GB).marc as any).stun, 1, 'stun');
});
prova('regra 506.3', "filtro atacando 'voce': não bate em quem ataca um planeswalker seu", () => {
  const e = cena({ campo: [[0, 'Jace Reawakened'], [0, 'Ornithopter'], [1, GB]] }); e.turno.ativo = 1; ate(e, 'atacar');
  atacaCom(e, objN(e, 1, GB), { o: objN(e, 0, 'Jace Reawakened').id }); fecha(e, 'atacar');
  const u = objN(e, 1, GB); ok(M.atacando(e, u), 'atacando o Jace'); ok(!M.bate(e, u, { atacando: 'voce', zona: 'campo' } as any, { voce: 0 }), 'não ataca você');
  ok(M.bate(e, u, { atacando: true, zona: 'campo' } as any, { voce: 0 }), 'atacando:true ainda bate');
});

// ---------- família: efeito extra da habilidade de mana em outro jogador (ehExtraMana aceita ganharVida de cadaOponente, mana-plano.ts) ----------
// Grove of the Burnwillows: "{T}: Add {R} or {G}. Each opponent gains 1 life."
const GR = 'Grove of the Burnwillows';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova(GR, 'pagar o Llanowar Elves com {G} do Grove: cada oponente ganha 1 de vida, você não', () => {
  const e = cena({ jogs: 3, campo: [[0, GR]], mao: [[0, 'Llanowar Elves']] }); const v = [0, 1, 2].map(j => e.jogs[j].vida);
  conjura(e, 'Llanowar Elves'); ok(objN(e, 0, 'Llanowar Elves'), 'Elfo no campo');
  igual([0, 1, 2].map(j => e.jogs[j].vida), [v[0], v[1] + 1, v[2] + 1], 'oponentes +1');
});
prova(GR, 'controle: o {C} do Grove não dá vida a ninguém', () => {
  const e = cena({ campo: [[0, GR]], mao: [[0, 'Sol Ring']] }); const fc = M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, GR).id && x.k === 0);
  ok(fc && fc.pacotes.some((p: any) => p.C === 1), '{C}'); igual(M.carta(GR).atv[0].fx.length, 1, 'só mana');
});
prova('regra 605.3', 'efeito extra da habilidade de mana: ganhar vida de cada oponente vale; dano no oponente não (a dor é só sua)', () => {
  ok(M.ehExtraMana({ op: 'ganharVida', quem: 'cadaOponente', qtd: 1 }), 'vida do oponente'); ok(M.ehExtraMana({ op: 'dano', quem: 'voce', qtd: 1 }), 'dor em você');
  ok(!M.ehExtraMana({ op: 'dano', quem: 'cadaOponente', qtd: 1 }), 'dano no oponente não');
});

// ---------- família: mayhem de terreno (kw mayhem sem custo: joga do cemitério se descartou neste turno, pilha/mayhem.ts) ----------
// Oscorp Industries: "When this land enters from a graveyard, you lose 2 life. Mayhem (You may play this card from your graveyard if you discarded it this turn.)"
const OI = 'Oscorp Industries';
const temTerreno = (e: any, id: number) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === id); };
prova(OI, 'descartada neste turno: joga do cemitério (entra virada) e perde 2 de vida', () => {
  const e = cena({ mao: [[0, OI]] }); const t = e.por(0, OI, { zona: 'mao' }); M.descartar(e, 0, [t.id]); igual(e.objs[t.id].zona, 'cemiterio', 'no cemitério');
  const v = e.jogs[0].vida; ok(temTerreno(e, t.id), 'pode jogar do cemitério'); respE(e, (o: any) => o.a === 'terreno' && o.id === t.id); resolveTudo(e);
  const o = objN(e, 0, OI); ok(o && o.virada, 'no campo virada'); igual(e.jogs[0].vida, v - 2, 'perdeu 2'); igual(e.jogs[0].terrenos, 1, 'contou o terreno do turno');
});
prova(OI, 'controle: no cemitério sem ter sido descartada (moída) não joga; já jogou terreno no turno também não', () => {
  const e = cena({ mao: [[0, OI]] }); const t = e.por(0, OI, { zona: 'mao' }); M.mover(e, t.id, 'cemiterio'); ok(!temTerreno(e, t.id), 'moída não');
  const g = cena({ mao: [[0, OI]] }); const u = g.por(0, OI, { zona: 'mao' }); M.descartar(g, 0, [u.id]); g.jogs[0].terrenos = 1; ok(!temTerreno(g, u.id), 'já jogou terreno');
});
prova('regra 702.187a', 'mayhem sem custo só vale para terreno; mágica com mayhem {custo} segue pelo custo (controle)', () => {
  const e = cena({ mao: [[0, OI], [0, 'Mayhem Devil']] }); const t = e.por(0, OI, { zona: 'mao' }); const d = e.por(0, 'Mayhem Devil', { zona: 'mao' });
  M.descartar(e, 0, [t.id, d.id]); ok(M.ehMayhemTerreno(e, 0, e.objs[t.id]), 'terreno'); ok(!M.ehMayhemTerreno(e, 0, e.objs[d.id]), 'criatura não'); igual(M.mayhemDe(e, 0, e.objs[t.id]), null, 'sem custo de mágica');
  ok(!M.ehMayhemTerreno(e, 1, e.objs[t.id]), 'só para quem descartou');
});

// ---------- família: a carta jogada pela permissão ganha algo (est podeJogar aoJogar, pilha/ao-jogar.ts) ----------
// Serra Paragon: "...play a land or cast a permanent spell with mana value 3 or less from your graveyard. If you do, it gains
// 'When this permanent is put into a graveyard from the battlefield, exile it and you gain 2 life.'"
const SP = 'Serra Paragon';
const destruir = (e: any, id: number) => M.executar(e, { op: 'destruir', em: 'este' }, { voce: 0, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, () => 0) || (M.avancar(e), resolveTudo(e));
const doCem = (e: any, id: number, a: string) => { M.avancar(e); respE(e, (o: any) => o.a === a && o.id === id); resolveTudo(e); };
prova(SP, 'o Urso conjurado do cemitério ganha: ao morrer vai para o exílio e você ganha 2', () => {
  const e = cena({ campo: [[0, SP], ...terrenos(2, 0, 'Forest')] }); const u = e.por(0, GB, { zona: 'cemiterio' }); doCem(e, u.id, 'conjurar');
  const o = objN(e, 0, GB); ok(o, 'Urso no campo'); const v = e.jogs[0].vida; destruir(e, o.id);
  igual(e.objs[u.id].zona, 'exilio', 'Urso exilado'); igual(e.jogs[0].vida, v + 2, '+2 de vida');
});
prova(SP, 'a Floresta jogada do cemitério também ganha; e gasta o "once during each of your turns"', () => {
  const e = cena({ campo: [[0, SP]] }); const f = e.por(0, 'Forest', { zona: 'cemiterio' }); const u = e.por(0, 'Ornithopter', { zona: 'cemiterio' }); doCem(e, f.id, 'terreno');
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'conjurar' && o.id === u.id), 'já usou no turno: o Ornitóptero não');
  const o = objN(e, 0, 'Forest'); const v = e.jogs[0].vida; destruir(e, o.id); igual(e.objs[f.id].zona, 'exilio', 'Floresta exilada'); igual(e.jogs[0].vida, v + 2, '+2');
});
prova(SP, 'controle: o Urso conjurado da mão não ganha nada (morre e fica no cemitério)', () => {
  const e = cena({ campo: [[0, SP], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); const u = e.por(0, GB, { zona: 'mao' }); doCem(e, u.id, 'conjurar');
  const v = e.jogs[0].vida; destruir(e, objN(e, 0, GB).id); igual(e.objs[u.id].zona, 'cemiterio', 'no cemitério'); igual(e.jogs[0].vida, v, 'sem vida');
});
prova('regra 601.2', 'aoJogar com se: o filtro olha a carta jogada (não criatura não ganha)', () => {
  const e = cena({ campo: [[0, GB]] }); const o = objN(e, 0, GB);
  M.aplicarAoJogar(e, { s: { aoJogar: [{ op: 'modificar', em: 'doEvento', kw: [{ k: 'pressa' }], dura: 'fimDoTurno', se: { tipo: ['Artifact'] } }] }, ctx: { voce: 0, este: o.id } }, o);
  ok(!M.temKw(e, o, 'pressa'), 'Urso não é artefato');
  M.aplicarAoJogar(e, { s: { aoJogar: [{ op: 'modificar', em: 'doEvento', kw: [{ k: 'pressa' }], dura: 'fimDoTurno', se: { tipo: ['Creature'] } }] }, ctx: { voce: 0, este: o.id } }, o);
  ok(M.temKw(e, o, 'pressa'), 'criatura ganha');
});
