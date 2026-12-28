// src/motor/testes/prova/mesa-spirit23-67.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Sporemound … Pariah's Shield). Esperado: Oracle.
// Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1, face?: any) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (face === undefined || o.face === face)); resolveTudo(e, f); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const GB = 'Grizzly Bears', HG = 'Hill Giant', A: any = [0, 'Ornithopter'];

// ── Sporemound ──
const SM = 'Sporemound';
prova(SM, 'Landfall — Whenever a land you control enters, create a 1/1 green Saproling creature token', () => {
  const e = cena({ campo: [[0, SM]], mao: [[0, 'Forest'], A] }); terreno(e, 'Forest');
  const f = fichas(e); igual(f.length, 1, 'um Saproling');
  ok(M.dadoDe(e, f[0]).sub.includes('Saproling') && M.temTipo(e, f[0], 'Creature'), 'criatura Saproling'); igual(pt(e, f[0]), [1, 1]);
});
prova(SM, 'controle: terreno do oponente entrando não dá ficha', () => {
  const e = cena({ campo: [[0, SM]] }); e.por(1, 'Forest'); segue(e); resolveTudo(e); igual(fichas(e).length, 0);
});

// ── Hide on the Ceiling ──
const HC = 'Hide on the Ceiling';
prova(HC, 'Exile X target artifacts and/or creatures; return under their owners\' control at the beginning of the next end step', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [1, HG], [1, 'Sol Ring']], mao: [[0, HC], A] });
  conjura(e, HC, ou(xIgual(2)));
  ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes('Sol Ring'), 'os dois exilados');
  ok(naZona(e, 1, 'exilio').includes(HG) && naZona(e, 1, 'exilio').includes('Sol Ring'));
  andaAte(e, 'final'); resolveTudo(e); andaAte(e, 'limpeza');
  ok(noCampo(e, 1).includes(HG) && noCampo(e, 1).includes('Sol Ring'), 'voltaram para o dono no final');
});

// ── The Master, Multiplied ──
const TM = 'The Master, Multiplied';
prova(TM, 'Myriad (palavra-chave) e a regra da lenda não vale para fichas de criatura que você controla', () => {
  ok((M.carta(TM).kw || []).some((k: any) => k.k === 'miriade'), 'miríade');
  const e = cena({ campo: [[0, TM]] }); const t = objN(e, 0, TM);
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 2, token: { copiaDe: 'este' } } as any, { voce: 0, este: t.id, alvos: [], ilegal: {}, lki: {} } as any, null);
  segue(e); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'lenda' ? 0 : -1);
  igual(noCampo(e, 0).filter((n: string) => n === TM).length, 3, 'o original e as duas fichas ficam');
});
prova(TM, 'controle: a lenda que não é ficha ainda segue a regra da lenda', () => {
  const e = cena({ campo: [[0, TM], [0, TM]] }); segue(e); resolveTudo(e, () => 0);
  igual(noCampo(e, 0).filter((n: string) => n === TM).length, 1, 'duas cartas: fica uma');
});

// ── Oltec Matterweaver ──
const OM = 'Oltec Matterweaver';
prova(OM, 'Whenever you cast a creature spell: Create a 1/1 colorless Gnome artifact creature token', () => {
  const e = cena({ campo: [[0, OM], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); conjura(e, GB, modo(0));
  const f = fichas(e); igual(f.length, 1); ok(M.dadoDe(e, f[0]).sub.includes('Gnome') && M.temTipo(e, f[0], 'Artifact') && M.temTipo(e, f[0], 'Creature'), 'Gnomo artefato criatura');
  igual(pt(e, f[0]), [1, 1]);
});
prova(OM, '… ou Create a token that\'s a copy of target artifact token you control (copia o Tesouro)', () => {
  const e = cena({ campo: [[0, OM], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } } as any, { voce: 0, alvos: [], ilegal: {}, lki: {} } as any, null);
  conjura(e, GB, ou(modo(1), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Treasure') : -1));
  igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 2, 'dois Tesouros');
});
prova(OM, 'controle: mágica que não é criatura não dispara', () => {
  const e = cena({ campo: [[0, OM], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Lightning Bolt'], A] });
  conjura(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(fichas(e).length, 0);
});

// ── Astarion, the Decadent ──
const AS = 'Astarion, the Decadent';
const semAtaque = (e: any) => { const a = objN(e, 0, AS); a.doente = true; a.entrouT = e.turno.n; };   // enjoado: não ataca (o 4/4 com vínculo mexeria na conta)
prova(AS, 'Deathtouch, lifelink', () => {
  const ks = (M.carta(AS).kw || []).map((k: any) => k.k); ok(ks.includes('toqueMortifero') && ks.includes('vinculoVida'));
});
prova(AS, 'Feed — no seu final o oponente perde de novo o que perdeu no turno', () => {
  const e = cena({ campo: [[0, AS]] }); semAtaque(e); M.executar(e, { op: 'perderVida', quem: 'cadaOponente', qtd: 3 } as any, { voce: 0, alvos: [], ilegal: {}, lki: {} } as any, null);
  const v1 = vida(e, 1); andaAte(e, 'final', modo(0)); resolveTudo(e, modo(0)); andaAte(e, 'limpeza', modo(0));
  igual(v1 - vida(e, 1), 3, 'mais 3');
});
prova(AS, 'Feed — Target opponent loses life equal to the amount of life they lost this turn', () => {
  const e = cena({ jogs: 3, campo: [[0, AS]] }); semAtaque(e); M.perderVida(e, 1, 3); M.perderVida(e, 2, 5);
  const ou2 = (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1;
  const v1 = vida(e, 1), v2 = vida(e, 2); andaAte(e, 'final', ou2); resolveTudo(e, ou2); andaAte(e, 'limpeza', ou2);
  igual(v2 - vida(e, 2), 5, 'o alvo perde os 5 dele'); igual(v1 - vida(e, 1), 0, 'o outro oponente não perde');
});
prova(AS, 'Friends — no seu final você ganha de novo o que ganhou no turno', () => {
  const e = cena({ campo: [[0, AS]] }); semAtaque(e); M.ganharVida(e, 0, 4);
  const v0 = vida(e, 0); andaAte(e, 'final', modo(1)); resolveTudo(e, modo(1)); andaAte(e, 'limpeza', modo(1));
  igual(vida(e, 0) - v0, 4, 'mais 4');
});

// ── Bramble Familiar // Fetch Quest ──
const BF = 'Bramble Familiar', BFN = 'Bramble Familiar // Fetch Quest';
prova(BFN, '{T}: Add {G}', () => {
  const e = cena({ campo: [[0, BF]] }); const b = objN(e, 0, BF); b.doente = false;
  ok(M.fontesDeMana(e, 0).some((x: any) => x.id === b.id && x.pacotes.some((p: any) => p.G >= 1)), 'dá {G}');
});
prova(BFN, '{1}{G}, {T}, Discard a card: Return this creature to its owner\'s hand', () => {
  const e = cena({ campo: [[0, BF], ...terrenos(2, 0, 'Forest')], mao: [A] }); const b = objN(e, 0, BF); b.doente = false; b.entrouT = -1;
  M.avancar(e); ativa(e, BF); resolveTudo(e, (p: any) => p.tipo === 'descartar' || p.tipo === 'escolherCarta' ? 0 : -1);
  ok(naZona(e, 0, 'mao').includes(BF), 'voltou para a mão'); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'descartou');
});
prova(BFN, 'Fetch Quest: Mill seven cards. Then put a creature, enchantment, or land card from among the milled cards onto the battlefield', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Forest')], mao: [[0, BF]] });
  e.por(0, 'Hill Giant', { zona: 'cemiterio' });   // já no cemitério: não vale (não foi moída)
  for (const n of ['Lightning Bolt', 'Lightning Bolt', GB, 'Lightning Bolt', 'Lightning Bolt', 'Lightning Bolt', 'Lightning Bolt']) e.por(0, n, { zona: 'grimorio' });
  conjura(e, BF, (p: any) => (p.tipo === 'escolherCarta' || p.tipo === 'alvo') ? p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === GB) : -1, 0);
  ok(noCampo(e, 0).includes(GB), 'o Urso moído entrou'); ok(!noCampo(e, 0).includes(HG), 'o Hill Giant de antes não');
  ok(naZona(e, 0, 'exilio').includes(BF), 'aventura: o Familiar vai para o exílio');
});

// ── Karlov of the Ghost Council ──
const KG = 'Karlov of the Ghost Council';
prova(KG, 'Whenever you gain life, put two +1/+1 counters on Karlov', () => {
  const e = cena({ campo: [[0, KG]] }); M.ganharVida(e, 0, 1); segue(e); resolveTudo(e);
  igual((objN(e, 0, KG).marc as any)['+1/+1'], 2);
});
prova(KG, '{W}{B}, Remove six +1/+1 counters from Karlov: Exile target creature', () => {
  const e = cena({ campo: [[0, KG], [0, 'Plains'], [0, 'Swamp'], [1, HG]] }); const k = objN(e, 0, KG); (k.marc as any)['+1/+1'] = 6;
  M.avancar(e); ativa(e, KG); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1);
  ok(naZona(e, 1, 'exilio').includes(HG), 'exilado'); igual((objN(e, 0, KG).marc as any)['+1/+1'] || 0, 0, 'tirou os seis');
});
prova(KG, 'controle: com cinco marcadores não ativa', () => {
  const e = cena({ campo: [[0, KG], [0, 'Plains'], [0, 'Swamp'], [1, HG]] }); (objN(e, 0, KG).marc as any)['+1/+1'] = 5;
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KG), 'sem a habilidade');
});

// ── Dark Petition ──
const DP = 'Dark Petition';
const pega = (e: any, n: string) => (p: any) => (p.tipo === 'escolherCarta' || p.tipo === 'buscar') ? p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n) : -1;
prova(DP, 'Search your library for a card, put that card into your hand', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp')], mao: [[0, DP]] }); e.por(0, HG, { zona: 'grimorio' });
  conjura(e, DP, pega(e, HG)); ok(naZona(e, 0, 'mao').includes(HG), 'na mão');
});
prova(DP, 'Spell mastery — com duas instantâneas/feitiços no cemitério, add {B}{B}{B}; sem, nada', () => {
  for (const [n, q] of [[2, 3], [1, 0]] as const) {
    // o Ornithopter na mão: o motor para e pergunta (sem jogada, passaria e a reserva esvaziaria)
    const e = cena({ campo: [...terrenos(5, 0, 'Swamp')], mao: [[0, DP], A] }); e.por(0, HG, { zona: 'grimorio' });
    for (let i = 0; i < n; i++) e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
    conjura(e, DP, pega(e, HG)); igual(e.jogs[0].reserva.B || 0, q, n + ' no cemitério');
  }
});

// ── Stunt Double ──
const SD = 'Stunt Double';
prova(SD, 'Flash; You may have this creature enter as a copy of any creature on the battlefield', () => {
  ok((M.carta(SD).kw || []).some((k: any) => k.k === 'lampejo'), 'lampejo');
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, HG]], mao: [[0, SD]] }); conjura(e, SD, sim);
  const c: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'a cópia está no campo'); igual([M.dadoDe(e, c).n, pt(e, c)], [HG, [3, 3]], 'é um Hill Giant 3/3');
});
prova(SD, 'controle: sem copiar entra 0/0 e morre', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, HG]], mao: [[0, SD]] }); conjura(e, SD, nao);
  ok(!noCampo(e, 0).includes(SD)); ok(naZona(e, 0, 'cemiterio').includes(SD));
});

// ── Pariah's Shield ──
const PS = "Pariah's Shield";
prova(PS, 'All damage that would be dealt to you is dealt to equipped creature instead', () => {
  const e = cena({ campo: [[0, PS], [0, HG], [1, GB]] }); e.pend = [];
  const s = objN(e, 0, PS), h = objN(e, 0, HG), g = objN(e, 1, GB); s.anexo = { id: h.id, ts: h.ts };
  const v0 = vida(e, 0); M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 2 } as any, { voce: 1, este: g.id, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null);
  igual([v0 - vida(e, 0), h.dano], [0, 2], 'o Hill Giant leva os 2');
  s.anexo = null as any; M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 2 } as any, { voce: 1, este: g.id, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null);
  igual(v0 - vida(e, 0), 2, 'controle: sem equipar o dano vem para você');
});
prova(PS, 'Equip {3}: anexa a uma criatura sua', () => {
  const e = cena({ campo: [[0, PS], [0, HG], ...terrenos(3, 0, 'Mountain')] });
  M.avancar(e); ativa(e, PS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1);
  igual(objN(e, 0, PS).anexo?.id, objN(e, 0, HG).id);
});
