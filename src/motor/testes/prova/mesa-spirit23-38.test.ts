// src/motor/testes/prova/mesa-spirit23-38.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Rampant Rejuvenator … Mortality Spear). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const podeConj = (e: any, n: string) => { if (!e.perg) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const morre = (e: any, o: any, f = (_p: any) => -1) => { e.perg = null; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
// resolve só a pilha (sem passar de etapa: a reserva de mana esvazia na troca, 500.4)
const soPilha = (e: any) => { if (!e.perg) M.avancar(e); for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 20; g++) { if (e.perg.tipo === 'acao') respE(e, (o: any) => o.a === 'passar'); else M.responder(e, M.agenteBasico()(e, e.perg)); } };
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const conta = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;

// ── Rampant Rejuvenator ──
const RR = 'Rampant Rejuvenator';
prova(RR, 'This creature enters with two +1/+1 counters on it (0/0 conjurada fica 2/2)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, RR]] }); conjura(e, RR);
  const o = objN(e, 0, RR); igual(mais1(o), 2); igual([M.poder(e, o), M.resistencia(e, o)], [2, 2]);
});
prova(RR, 'When this creature dies, search for up to X basic lands (X = poder) onto the battlefield: 2/2 → 2 Wastes; com 3 marcadores → 3', () => {
  for (const q of [2, 3]) {
    const e = cena({ campo: [[0, RR]] }); const o = objN(e, 0, RR); (o.marc as any)['+1/+1'] = q;
    const w = conta(e, 0, 'Wastes'); morre(e, o);
    igual(conta(e, 0, 'Wastes') - w, q, 'terrenos básicos no campo com poder ' + q); ok(naZona(e, 0, 'cemiterio').includes(RR));
  }
});

// ── Archpriest of Shadows ──
const AP = 'Archpriest of Shadows';
prova(AP, 'Backup 1: +1/+1 no Urso; ele ganha deathtouch e o gatilho até o fim do turno; atacando e causando dano devolve o Gigante do cemitério', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, GB]], mao: [[0, AP]] }); e.por(0, HG, { zona: 'cemiterio' });
  conjura(e, AP, pega(e, GB)); const b = objN(e, 0, GB);
  igual(mais1(b), 1, 'marcador no Urso'); ok(M.temKw(e, b, 'toqueMortifero'), 'Urso com toque mortífero');
  ataca(e, GB, pega(e, HG)); ok(noCampo(e, 0).includes(HG), 'o Gigante voltou ao campo'); igual(vida(e, 1), 37, '3 de dano');
});
prova(AP, 'Backup: o que o Urso ganhou acaba no fim do turno (sem toque mortífero no turno seguinte; o marcador fica)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, GB]], mao: [[0, AP]] }); conjura(e, AP, pega(e, GB));
  andaAte(e, 'manutencao'); const b = objN(e, 0, GB); ok(!M.temKw(e, b, 'toqueMortifero'), 'acabou'); igual(mais1(b), 1, 'marcador fica');
});
prova(AP, 'Backup em si mesmo: só o marcador (5/5), e o próprio Arcipreste tem deathtouch e devolve criatura ao causar dano de combate', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp')], mao: [[0, AP]] }); conjura(e, AP); const a = objN(e, 0, AP);
  igual([M.poder(e, a), M.resistencia(e, a)], [5, 5]); ok(M.temKw(e, a, 'toqueMortifero'));
  const c = cena({ campo: [[0, AP]] }); c.por(0, HG, { zona: 'cemiterio' }); ataca(c, AP, pega(c, HG));
  ok(noCampo(c, 0).includes(HG), 'devolveu o Gigante'); igual(vida(c, 1), 36);
});

// ── Soulless Jailer ──
const SJ = 'Soulless Jailer';
prova(SJ, 'Permanent cards in graveyards can\'t enter the battlefield: Reanimate no Gigante não o traz (controle: sem o Carcereiro traz)', () => {
  for (const com of [true, false]) {
    const e = cena({ campo: [...(com ? [[1, SJ]] : []), [0, 'Swamp']], mao: [[0, 'Reanimate']] }); e.por(0, HG, { zona: 'cemiterio' });
    conjura(e, 'Reanimate', pega(e, HG)); igual(noCampo(e, 0).includes(HG), !com, com ? 'com Carcereiro: fica no cemitério' : 'sem: volta');
  }
});
prova(SJ, 'Players can\'t cast noncreature spells from graveyards: flashback do Think Twice travado (controle: sem ele pode)', () => {
  for (const com of [true, false]) {
    const e = cena({ campo: [...(com ? [[1, SJ]] : []), ...terrenos(3, 0, 'Island')] }); e.por(0, 'Think Twice', { zona: 'cemiterio' });
    igual(podeConj(e, 'Think Twice'), !com, com ? 'com Carcereiro' : 'sem');
  }
});
prova(SJ, 'controle: criatura da mão entra normalmente; artefato criatura 0/4', () => {
  const e = cena({ campo: [[0, SJ], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(e, GB); ok(noCampo(e, 0).includes(GB));
  const j = objN(e, 0, SJ); igual([M.poder(e, j), M.resistencia(e, j)], [0, 4]); ok(M.temTipo(e, j, 'Artifact'));
});

// ── Frontier Siege ──
const FS = 'Frontier Siege';
const modo = (v: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
prova(FS, 'Khans — no começo de cada principal minha, {G}{G}: na principal 2 conjuro o Urso sem terreno', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, FS], [0, GB]] }); conjura(e, FS, modo('Khans'));
  igual(e.jogs[0].reserva.G || 0, 0, 'na principal 1 em que entrou: nada');
  andaAte(e, 'principal2'); soPilha(e); igual(e.jogs[0].reserva.G || 0, 2, '{G}{G} na reserva'); ok(podeConj(e, GB), 'paga o Urso');
});
prova(FS, 'Dragons — criatura voadora minha entra: pode lutar com criatura que não controlo (Serra Angel mata o Urso dele)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [1, GB]], mao: [[0, FS], [0, 'Serra Angel'], [0, HG]] }); conjura(e, FS, modo('Dragons'));
  const s = e.por(0, 'Serra Angel', { zona: 'mao' }); e.perg = null; M.mover(e, s.id, 'campo'); M.avancar(e);
  resolveTudo(e, ou(pega(e, GB, 1), (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim') : -1));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso dele morreu'); igual(objN(e, 0, 'Serra Angel').dano, 2, 'o Anjo levou 2');
  const h = e.por(0, HG, { zona: 'mao' }); e.perg = null; M.mover(e, h.id, 'campo'); M.avancar(e); igual(e.pilha.length, 0, 'sem voar: nada dispara');
});

// ── Leyline of Hope ──
const LH = 'Leyline of Hope';
prova(LH, 'If this card is in your opening hand… (começa no campo)', () => {
  const e = cena({ campo: [[0, LH]] }); ok((M.dadoDe(e, objN(e, 0, LH)).kw || []).some((k: any) => k.k === 'comecaNoCampo'));
});
prova(LH, 'If you would gain life, you gain that much life plus 1 instead (o oponente não)', () => {
  const e = cena({ campo: [[0, LH]] }); M.ganharVida(e, 0, 3); igual(vida(e, 0), 44); M.ganharVida(e, 1, 3); igual(vida(e, 1), 43);
});
prova(LH, 'with at least 7 life more than starting: criaturas minhas +2/+2 (47 sim, 46 não; a do oponente não)', () => {
  const e = cena({ campo: [[0, LH], [0, GB], [1, GB]] }); const b = objN(e, 0, GB), d = objN(e, 1, GB);
  e.jogs[0].vida = 46; igual(M.poder(e, b), 2, '46: não'); e.jogs[0].vida = 47; igual([M.poder(e, b), M.resistencia(e, b)], [4, 4], '47: +2/+2'); igual(M.poder(e, d), 2, 'a dele não');
});

// ── Shelter ──
const SH = 'Shelter';
prova(SH, 'Target creature you control gains protection from the color of your choice; draw a card', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, GB]], mao: [[0, SH]] }); const m = e.jogs[0].zonas.mao.length;
  conjura(e, SH, ou(pega(e, GB), (p: any) => p.ops.findIndex((o: any) => o.v === 'R' || o.cor === 'R' || o.c === 'R')));
  const b = objN(e, 0, GB); ok(M.protegeDe(e, b, { cores: 'R' }), 'proteção do vermelho'); ok(!M.protegeDe(e, b, { cores: 'B' }), 'não do preto');
  igual(e.jogs[0].zonas.mao.length, m, 'saiu o Shelter, entrou uma comprada'); ok(naZona(e, 0, 'cemiterio').includes(SH));
});
prova(SH, 'mágica instantânea {1}{W}: só em criatura minha (a do oponente não é alvo)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [1, GB]], mao: [[0, SH]] }); ok(!podeConj(e, SH), 'sem alvo legal'); ok(M.temTipo(e, e.por(0, SH, { zona: 'mao' }), 'Instant'));
});

// ── Ensnared by the Mara ── (a escolha vilã está em falta: só custo e tipo)
const EM = 'Ensnared by the Mara';
prova(EM, 'feitiço vermelho de valor de mana 4 ({2}{R}{R})', () => {
  const e = cena({ mao: [[0, EM]] }); const o = e.por(0, EM, { zona: 'mao' }); const d = M.dadoDe(e, o);
  ok(M.temTipo(e, o, 'Sorcery')); igual([d.vm, d.cores], [4, 'R']);
});

// ── Oscorp Industries ──
const OI = 'Oscorp Industries';
prova(OI, 'This land enters tapped; {T}: Add {U}, {B}, or {R}; da mão não perde vida', () => {
  const e = cena({ mao: [[0, OI]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === OI); resolveTudo(e);
  const o = objN(e, 0, OI); ok(o.virada, 'entrou virada'); igual(vida(e, 0), 40, 'da mão: sem perda');
  const prod = new Set<string>(); for (const a of M.dadoDe(e, o).atv || []) for (const f of a.fx || []) for (const c of ([] as string[]).concat(f.prod || [])) prod.add(c);
  igual([...prod].sort(), ['B', 'R', 'U']);
});
prova(OI, 'When this land enters from a graveyard, you lose 2 life', () => {
  const e = cena({}); const o = e.por(0, OI, { zona: 'cemiterio' }); e.perg = null; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e);
  igual(vida(e, 0), 38);
});

// ── Mistblade Shinobi ──
const MS = 'Mistblade Shinobi';
prova(MS, 'dano de combate a um jogador: pode devolver criatura daquele jogador para a mão do dono', () => {
  const e = cena({ campo: [[0, MS], [1, HG]] }); ataca(e, MS, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : pega(e, HG, 1)(p));
  ok(naZona(e, 1, 'mao').includes(HG), 'o Gigante voltou à mão dele'); igual(vida(e, 1), 39);
});
prova(MS, 'Ninjutsu {U}: troca o Urso não bloqueado pelo Shinobi, que entra virado e atacando', () => {
  const e = cena({ campo: [[0, GB], [0, 'Island']], mao: [[0, MS]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  let feito = false;
  for (let g = 0; g < 30 && e.perg && !feito && e.turno.passo !== 'principal2'; g++) {
    const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === MS) : -1;
    if (k >= 0) { M.responder(e, k, (x: any) => !!x.perg); feito = true; }
    else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg);
  }
  ok(feito, 'ninjutsu oferecido'); resolveTudo(e, pega(e, GB)); const s = objN(e, 0, MS); ok(s && s.virada, 'entrou virado'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou');
  andaAte(e, 'principal2'); igual(vida(e, 1), 39, '1 de dano do Shinobi');
});

// ── Mortality Spear ──
const MSp = 'Mortality Spear';
prova(MSp, 'Destroy target nonland permanent: o Sol Ring dele (terreno não é alvo)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...terrenos(2, 0, 'Forest'), [1, 'Sol Ring'], [1, 'Forest']], mao: [[0, MSp]] });
  const vistos: string[] = []; conjura(e, MSp, (p: any) => { if (p.tipo === 'alvo') { p.ops.forEach((o: any) => o.o !== undefined && vistos.push(e.objs[o.o].n)); return pega(e, 'Sol Ring', 1)(p); } return -1; });
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring')); ok(!vistos.includes('Forest'), 'terreno fora: ' + vistos);
});
prova(MSp, 'This spell costs {2} less if you gained life this turn: com 2 terrenos só depois de ganhar vida', () => {
  const nova = () => cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [1, 'Sol Ring']], mao: [[0, MSp]] });
  ok(!podeConj(nova(), MSp), 'sem ganhar vida: {2}{B}{G}');
  const e = nova(); M.ganharVida(e, 0, 1); ok(podeConj(e, MSp), 'ganhou vida: {B}{G}');
  const f = nova(); M.ganharVida(f, 1, 1); ok(!podeConj(f, MSp), 'vida do oponente não conta');
  const t = nova(); M.ganharVida(t, 0, 1); t.turno.n += 2; ok(!podeConj(t, MSp), 'vida ganha em outro turno não conta');
});
